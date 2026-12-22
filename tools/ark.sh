#!/bin/bash
# Sätter ihop provbilder till ett ark: bash tools/ark.sh <ut> <bild> <bild> …  (från tools/out/prov)
cd "$(dirname "$0")/out/prov" && python -c "
import sys
from PIL import Image
I=[Image.open(n+'.png').convert('RGB').resize((312,675)) for n in sys.argv[2:]]
W=Image.new('RGB',(316*len(I),675),'white')
[W.paste(a,(i*316,0)) for i,a in enumerate(I)]
W.save(sys.argv[1]+'.png')" "$@"
