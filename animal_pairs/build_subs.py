# Writes Animal_Pairs_1.srt and Animal_Pairs_1.ass from the cue list below.
# The last two cues sit at the top of the frame, above the app icon, clear of the App Store badge.
# Cue times are Whisper large-v3 word times (first word start - 0.05 s, last word end + about 0.2 s).
import pathlib
HERE = pathlib.Path(__file__).parent
CUES = [
    (2.85, 5.95, ["Shh! Can you hear", "the Christmas bells?"]),
    (6.37, 9.70, ["Something magical", "is happening in Animal Pairs!"]),
    (9.93, 11.93, ["Momo, Iris and Nori"]),
    (11.95, 13.70, ["are dressed in their", "Christmas best,"]),
    (13.73, 16.76, ["ready for a snowy adventure", "filled with surprises,"]),
    (16.81, 19.20, ["giggles and adorable", "little matches."]),
    (19.29, 22.40, ["Come and discover", "the Christmas magic with us!"]),
    (22.85, 24.95, ["Available now", "on the App Store!"], "top"),
    (25.03, 27.30, ["Download", "Animal Pairs today!"], "top"),
]
def srt_t(s):
    h, m = int(s // 3600), int(s % 3600 // 60); sec = s % 60
    return f"{h:02d}:{m:02d}:{int(sec):02d},{int(round((sec % 1) * 1000)):03d}"
def ass_t(s):
    h, m = int(s // 3600), int(s % 3600 // 60); sec = s % 60
    return f"{h}:{m:02d}:{sec:05.2f}"
(HERE / "Animal_Pairs_1.srt").write_text("".join(f"{i}\n{srt_t(a)} --> {srt_t(b)}\n" + "\n".join(lines) + "\n\n" for i, (a, b, lines, *_) in enumerate(CUES, 1)), encoding="utf-8")
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Kids,Fredoka SemiBold,70,&H00FFFFFF,&H00FFFFFF,&H001A2D5A,&H64000000,0,0,0,0,100,100,0.5,0,1,6,3,2,70,70,250,1
Style: KidsTop,Fredoka SemiBold,70,&H00FFFFFF,&H00FFFFFF,&H001A2D5A,&H64000000,0,0,0,0,100,100,0.5,0,1,6,3,8,70,70,330,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
(HERE / "Animal_Pairs_1.ass").write_text(head + "".join(f"Dialogue: 0,{ass_t(a)},{ass_t(b)},{'KidsTop' if pos else 'Kids'},,0,0,0,,{{\\fad(120,140)}}" + "\\N".join(lines) + "\n" for a, b, lines, *pos in CUES), encoding="utf-8")
print("wrote", len(CUES), "cues")
