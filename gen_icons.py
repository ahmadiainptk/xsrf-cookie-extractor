import zlib, struct

def make_png(size, pixel_fn):
    """Create a PNG where pixel_fn(x, y, size) returns (r,g,b,a)."""
    raw = b''
    for y in range(size):
        raw += b'\x00'  # filter byte
        for x in range(size):
            raw += bytes(pixel_fn(x, y, size))

    def chunk(typ, data):
        c = struct.pack('>I', len(data)) + typ + data
        c += struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
        return c

    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw)
    return sig + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')

def shield_icon(size):
    """Draw a shield with a checkmark using point-in-shape math."""
    def in_shield(x, y):
        # Normalized coords 0..1
        nx = (x + 0.5) / size
        ny = (y + 0.5) / size
        # Shield path (piecewise): top, mid, bottom taper
        # Left edge slopes inward from top to bottom
        left = 0.12 + 0.20 * ny   # ~0.12 at top to ~0.32 at bottom
        right = 1.0 - left
        # vertical extent
        if ny < 0.06 or ny > 0.92:
            return False
        # top curve region
        if ny < 0.15:
            # round top
            return False  # keep simple, straight top
        return left <= nx <= right

    # Checkmark segment (within shield), normalized
    def in_check(x, y):
        nx = (x + 0.5) / size
        ny = (y + 0.5) / size
        # define check as 3 points: start(0.32,0.55) mid(0.45,0.70) end(0.70,0.35)
        # test distance to two line segments
        def seg_dist(px, py, ax, ay, bx, by):
            vx, vy = bx - ax, by - ay
            wx, wy = px - ax, py - ay
            t = max(0, min(1, (wx*vx + wy*vy) / (vx*vx + vy*vy)))
            dx, dy = px - (ax + t*vx), py - (ay + t*vy)
            return (dx*dx + dy*dy) ** 0.5

        d1 = seg_dist(nx, ny, 0.32, 0.56, 0.46, 0.70)
        d2 = seg_dist(nx, ny, 0.46, 0.70, 0.70, 0.34)
        return min(d1, d2) < 0.045

    def pixel(x, y, s):
        if in_check(x, y):
            return (255, 255, 255, 255)  # white check
        if in_shield(x, y):
            return (55, 66, 250, 255)    # blue shield
        return (0, 0, 0, 0)              # transparent

    return pixel

for size in [16, 48, 128]:
    with open(f'icons/icon{size}.png', 'wb') as f:
        f.write(make_png(size, shield_icon(size)))
    print(f'icon{size}.png created')
