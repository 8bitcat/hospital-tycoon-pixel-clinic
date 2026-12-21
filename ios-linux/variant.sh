# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Hospital Tycoon: Pixel Clinic har bara en variant.
#   . ios-linux/variant.sh [hospital]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-hospital}
case "$VARIANT" in
  hospital) APPNAMN=HospitalTycoon; BUNDLE=io.eightbitcat.hospitaltycoonpixelclinic; APPID=6850293039; NAMN="Hospital Tycoon: Pixel Clinic"; SCHEMA=hospitaltycoon ;;
  *) echo "okänd variant «$VARIANT» (hospital)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
