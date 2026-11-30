#!/usr/bin/env python3
"""Adrese Teslim A.Ş. — src/ altındaki parçaları tek index.html dosyasına birleştirir.
Kullanım: python3 build.py   (depo kökünde çalıştır)"""
import glob, os
R = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(R, p), encoding="utf-8").read()
js = "".join(rd(p) for p in sorted(glob.glob(os.path.join(R, "src/js/*.js"))))
out = (rd("src/head.html") + "<style>" + rd("src/style.css") + "</style>\n</head>\n<body>\n" + rd("src/body.html")
       + '\n<script src="https://cdn.jsdelivr.net/npm/maplibre-gl@5.16.0/dist/maplibre-gl.js"></script>\n<script>\n' + js + "</script>\n</body>\n</html>\n")
open(os.path.join(R, "index.html"), "w", encoding="utf-8").write(out)
print("index.html:", len(out), "karakter")
