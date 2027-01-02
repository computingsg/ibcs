"""What the second ways of the labs share."""


def chance(seed):
    """The luck of site/labkit.js: chance(7)() gives numbers from 0 to 1, the same ones every time."""
    x = (seed * 7919 + 101) % 2147483647

    def one():
        nonlocal x
        x = x * 48271 % 2147483647
        return x / 2147483647
    return one
