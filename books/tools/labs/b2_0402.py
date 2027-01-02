"""The corridor: the printed Python itself, run on these doors."""
import printed

CODE = {'binary': printed.G2['py'], 'linear': printed.G2['lin']}


def run(s):
    return printed.search_run(CODE[s['search']], s['search'] + '_search', s['items'], s['target'])
