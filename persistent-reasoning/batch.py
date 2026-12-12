limit_mb = 500
limit_min = 10
batch = 1000

for attempt in range(1, 5):
    mb = batch * 0.8
    minutes = 4000 / batch
    print("Try", attempt, "-", batch, "rows")
    print(" ", mb, "MB /", minutes, "min")

    if mb > limit_mb:
        print("  Too much memory")
        batch //= 2
    elif minutes > limit_min:
        print("  Too slow")
        batch *= 2
    else:
        print("  Both checks pass")
        break
else:
    print("Stopped. No verified solution.")
