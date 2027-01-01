import {
  CanvasTexture,
  createSystem,
  type Entity,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  Pressed,
  SRGBColorSpace,
  type UIKit,
} from '@iwsdk/core';
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { OPEN_BOOK } from '../scene-assets/study-tools.scene-asset.js';
import { DOCS } from '../study/content.js';
import { Reader, ShelfBook } from '../study/components.js';
import { bindPanel } from './panel.js';

GlobalWorkerOptions.workerSrc = workerUrl;

const PANEL_ID = 'reader-panel';
/** Doc index used for the PDF the student adds from their computer. */
const OWN = DOCS.length;
const PAGE_H = 1400;
const PAGE_W = Math.round((PAGE_H * OPEN_BOOK.pageWidth) / OPEN_BOOK.pageDepth);

interface ClickLike {
  uv?: { x: number; y: number };
}

/**
 * The open book on the desk. It renders two real PDF pages (pdf.js) onto its paper.
 * Tap the right page to go forward and the left page to go back, or use the strip in front.
 * A book pressed on the shelf opens there, and "Add a book" on the page opens your own PDF.
 */
export class ReaderSystem extends createSystem({
  readers: { required: [Reader] },
  pressedBooks: { required: [ShelfBook, Pressed] },
}) {
  private reader: Entity | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private texture: CanvasTexture | null = null;
  private pdfs = new Map<number, Promise<PDFDocumentProxy>>();
  private ownTitle = 'Your book';
  private shownDoc = -1;
  private shownPage = -1;
  private token = 0;
  private subject?: UIKit.Text;
  private title?: UIKit.Text;
  private pageText?: UIKit.Text;

  init(): void {
    this.queries.readers.subscribe('qualify', (e) => this.attach(e));
    for (const e of this.queries.readers.entities) this.attach(e);
    this.queries.pressedBooks.subscribe('qualify', (book) => this.open(book.getValue(ShelfBook, 'doc') ?? 0));
    const { el, on } = bindPanel(this.world, PANEL_ID, this.cleanupFuncs);
    this.subject = el('reader-subject');
    this.title = el('reader-title');
    this.pageText = el('reader-page');
    on('reader-prev', () => this.turn(-2));
    on('reader-next', () => this.turn(2));
    this.listenForUploads();
  }

  private attach(e: Entity): void {
    if (this.reader) return;
    const pages = e.object3D?.getObjectByName('BookPages') as Mesh | undefined;
    if (!pages) return;
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W * 2;
    canvas.height = PAGE_H;
    this.ctx = canvas.getContext('2d');
    this.texture = new CanvasTexture(canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 8;
    pages.material = new MeshStandardMaterial({ map: this.texture, roughness: 0.9 });
    const obj = pages as Object3D & { addEventListener(t: string, f: (e: ClickLike) => void): void };
    obj.addEventListener('click', (ev: ClickLike) => {
      if (ev.uv) this.turn(ev.uv.x < 0.5 ? -2 : 2);
    });
    this.reader = e;
  }

  private listenForUploads(): void {
    const input = document.getElementById('book-file') as HTMLInputElement | null;
    if (!input) return;
    const pick = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const data = new Uint8Array(await file.arrayBuffer());
      this.ownTitle = file.name.replace(/\.pdf$/i, '');
      this.pdfs.set(OWN, getDocument({ data, isEvalSupported: false }).promise);
      this.shownDoc = -1;
      this.open(OWN);
      input.value = '';
    };
    input.addEventListener('change', pick);
    this.cleanupFuncs.push(() => input.removeEventListener('change', pick));
  }

  private open(doc: number): void {
    const r = this.reader;
    if (!r) return;
    r.setValue(Reader, 'doc', doc);
    r.setValue(Reader, 'page', 0);
  }

  private turn(step: number): void {
    const r = this.reader;
    if (!r) return;
    const count = r.getValue(Reader, 'pageCount') ?? 0;
    const page = (r.getValue(Reader, 'page') ?? 0) + step;
    const last = Math.max(0, count - 1);
    r.setValue(Reader, 'page', Math.max(0, Math.min(last - (last % 2), page)));
  }

  private load(doc: number): Promise<PDFDocumentProxy> {
    let p = this.pdfs.get(doc);
    if (!p) {
      p = getDocument({ url: `${import.meta.env.BASE_URL}${DOCS[doc].file}`, isEvalSupported: false }).promise;
      this.pdfs.set(doc, p);
    }
    return p;
  }

  private paper(x: number): void {
    const ctx = this.ctx!;
    ctx.fillStyle = '#f8f4ea';
    ctx.fillRect(x, 0, PAGE_W, PAGE_H);
  }

  private async drawPage(pdf: PDFDocumentProxy, index: number, x: number, token: number): Promise<void> {
    const ctx = this.ctx!;
    this.paper(x);
    if (index >= pdf.numPages) return;
    const page = await pdf.getPage(index + 1);
    if (token !== this.token) return;
    const base = page.getViewport({ scale: 1 });
    const margin = PAGE_W * 0.03;
    const scale = Math.min((PAGE_W - margin * 2) / base.width, (PAGE_H - margin * 2) / base.height);
    const viewport = page.getViewport({ scale });
    ctx.save();
    ctx.translate(x + (PAGE_W - viewport.width) / 2, (PAGE_H - viewport.height) / 2);
    await page.render({ canvasContext: ctx, viewport }).promise;
    ctx.restore();
  }

  /** Soft shadow into the spine, as on real paper. */
  private gutter(): void {
    const ctx = this.ctx!;
    const g = ctx.createLinearGradient(PAGE_W - PAGE_W * 0.08, 0, PAGE_W + PAGE_W * 0.08, 0);
    g.addColorStop(0, 'rgba(70,50,30,0)');
    g.addColorStop(0.5, 'rgba(70,50,30,0.22)');
    g.addColorStop(1, 'rgba(70,50,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(PAGE_W * 0.92, 0, PAGE_W * 0.16, PAGE_H);
  }

  private async show(doc: number, page: number): Promise<void> {
    const r = this.reader;
    if (!r || !this.ctx) return;
    const token = ++this.token;
    r.setValue(Reader, 'loading', true);
    try {
      const pdf = await this.load(doc);
      if (token !== this.token) return;
      r.setValue(Reader, 'pageCount', pdf.numPages);
      const left = Math.max(0, Math.min(pdf.numPages - 1, page - (page % 2)));
      await this.drawPage(pdf, left, 0, token);
      await this.drawPage(pdf, left + 1, PAGE_W, token);
      if (token !== this.token) return;
      this.gutter();
      if (this.texture) this.texture.needsUpdate = true;
      const right = Math.min(pdf.numPages, left + 2);
      this.pageText?.setProperties({
        text: `Pages ${left + 1}${right > left + 1 ? `-${right}` : ''} of ${pdf.numPages}`,
      });
    } catch (err) {
      console.error('The book could not be opened', err);
      this.pageText?.setProperties({ text: 'This PDF could not be opened.' });
    } finally {
      if (token === this.token) r.setValue(Reader, 'loading', false);
    }
  }

  update(): void {
    const r = this.reader;
    if (!r) return;
    const doc = Math.max(0, Math.min(OWN, r.getValue(Reader, 'doc') ?? 0));
    const page = r.getValue(Reader, 'page') ?? 0;
    if (doc === this.shownDoc && page === this.shownPage) return;
    if (doc === OWN && !this.pdfs.has(OWN)) return;
    if (doc !== this.shownDoc) {
      this.subject?.setProperties({ text: doc === OWN ? 'YOUR BOOK' : DOCS[doc].subject.toUpperCase() });
      this.title?.setProperties({ text: doc === OWN ? this.ownTitle : DOCS[doc].title });
    }
    this.shownDoc = doc;
    this.shownPage = page;
    void this.show(doc, page);
  }
}
