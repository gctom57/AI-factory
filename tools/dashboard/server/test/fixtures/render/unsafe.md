# Unsafe input

<script>alert(1)</script>

Inline: <img src=x onerror=alert(1)> stays text.

<img src=x onerror=alert(1)>

![an image](x.png)

[a script link](javascript:alert(1))
