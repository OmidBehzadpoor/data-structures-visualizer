export const tilingSizes = [2, 4, 8, 16];

// شماره‌ی خط‌ها در tilingSteps به همین کد وابسته است (۸، ۱۶ و ۲۵)
export const tilingCode = (n: number, holeR: number, holeC: number) => `def tile(top, left, size, hole_r, hole_c):
    global count
    if size == 1:
        return
    half = size // 2
    mid_r, mid_c = top + half, left + half
    # برای هر ربع: گوشه‌ی بالا-چپ و خانه‌ی وسطیِ آن
    quads = [(top, left, mid_r - 1, mid_c - 1), (top, mid_c, mid_r - 1, mid_c),
             (mid_r, left, mid_r, mid_c - 1), (mid_r, mid_c, mid_r, mid_c)]
    count += 1                             # یک کاشی L تازه
    holes = []
    for r, c, cr, cc in quads:
        if r <= hole_r < r + half and c <= hole_c < c + half:
            holes.append((hole_r, hole_c))
        else:
            board[cr][cc] = count          # یک خانه از کاشی L
            holes.append((cr, cc))
    for (r, c, _, _), (hr, hc) in zip(quads, holes):
        tile(r, c, half, hr, hc)

n, hole_r, hole_c = ${n}, ${holeR}, ${holeC}
board = [[0] * n for _ in range(n)]
board[hole_r][hole_c] = -1
count = 0
tile(0, 0, n, hole_r, hole_c)`;
