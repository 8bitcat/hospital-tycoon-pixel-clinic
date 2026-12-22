# Ritar om siffran 5 i PixelifySans (originalets 5 går inte att skilja från S och 8). Körs en gång: python tools/femman.py
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.varLib.iup import iup_delta
from array import array
F='spel/fonts/PixelifySans.ttf'; t=TTFont(F); gl=t['glyf']; S=gl['S']; g=gl['five']
# (x hämtas ur S-punkt, y ur S-punkt), så att fetstilens förskjutningar följer med
M=[(i,i) for i in range(8)]+[(10,8),(10,13),(16,14),(16,19)]+[(i,i) for i in range(20,28)]
c=list(S.coordinates); assert len(c)==28
mix=lambda p:[(round(p[a][0]),round(p[b][1])) for a,b in M]
nya=[]
for v in t['gvar'].variations['S']:
    d=v.coordinates; full=iup_delta(d,c+[(0,0),(586,0),(0,0),(0,0)],[27])
    nya.append(TupleVariation(v.axes,mix(full)+[(round(x),round(y)) for x,y in full[28:]]))
g.coordinates=GlyphCoordinates(mix(c)); g.endPtsOfContours=[len(M)-1]; g.flags=array('B',[1]*len(M))
g.recalcBounds(gl); t['gvar'].variations['five']=nya
t.save(F); print('ok',len(nya),'vikter')
