import sys,time; __file__=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(sys.argv[0])),'house.py')
exec(open(__file__).read().split("if __name__=='__main__'")[0])
V={'nakhl':((-5.6,-12.2,1.7),(.2,2,1.75),27,1.0),'dhow':((.2,43.2,1.5),(3.5,46.4,.85),23,1.25),'safa':((-.6,20.7,1.55),(2.9,25.6,1.0),23,1.25),'qamar':((-3.4,50.6,1.6),(1.2,60,1.05),23,1.0)}
if __name__=='__main__' or 1:
    pre,w,h,s,names=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(',')
    for n in names:
        if n=="horizon": pose(95); cam.rotation_euler=(P/2,0,-.10)
        else:
            p,t,l,e=V[n]; cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cd.lens=l; cd.shift_x=cd.shift_y=0; sc.view_settings.exposure=e
        a=time.time(); shot(f'{D}/{pre}_{n}.png',w,h,s); print('T',n,time.time()-a,flush=True)
