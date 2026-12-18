import subprocess,sys,os
R='public/art'; S='/tmp/claude-0/s/539348584582/scratchpad'
# (scene, [(sprite_file, anchorX, anchorY, ax, ay)])
L={
'title':[('title/pair_0',540,1400,280,520)],
'village':[('village/son_sit_0',620,1340,260,520)],
'road':[('common/son_walk_2',420,1330,320,640)],
'door':[('door/door_pair_0',540,1400,500,520)],
'farewell':[('common/mother_wave_0',240,1330,280,600),('common/son_walk_0',640,1260,320,640)],
'city':[('city/son_desk_0',400,1150,320,420)],
'phone':[('phone/son_phone_0',540,1400,280,660)],
'rush':[('common/son_run_1',540,1380,380,640)],
'home':[('home/mother_lie_0',770,1310,320,300),('common/son_stand_0',420,1390,280,640)],
'medicine':[('medicine/serve_2',630,1330,500,600)],
'water':[('home/mother_lie_0',770,1310,320,300),('water/pour_8',450,1380,300,660)],
'dua':[('dua/dua_20',630,1330,500,660)],
'blessing':[('blessing/happy_0',540,1420,310,520)],
'hadith':[('hadith/seat_0',540,1420,450,580)],
'endcard':[],
}
only=sys.argv[1:] or list(L)
for sc in only:
    bgs=sorted([f for f in os.listdir(f'{R}/{sc}') if f.startswith('bg_')],key=lambda f:int(f[3:].split('.')[0]))
    inp=['-i',f'{R}/{sc}/{bgs[-1]}']; fc=''; last='[0]'
    for k,(f,x,y,ax,ay) in enumerate(L[sc]):
        inp+=['-i',f'{R}/{f}.png']; fc+=f'{last}[{k+1}]overlay={x-ax}:{y-ay}[v{k}];'; last=f'[v{k}]'
    fc+=f'{last}scale=360:-1'
    cmd=['ffmpeg','-v','error','-y']+inp+['-filter_complex',fc if L[sc] else 'scale=360:-1',f'{S}/sh_{sc}.png'] if L[sc] else ['ffmpeg','-v','error','-y']+inp+['-vf','scale=360:-1',f'{S}/sh_{sc}.png']
    subprocess.run(cmd)
