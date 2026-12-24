"""Every nx-flint function returns exactly what NetworkX returns, and runs natively."""
import networkx as nx
import pytest

import flintlang
import nx_flint.interface

nx.config.warnings_to_ignore.add("cache")

UNDIRECTED = {
    "karate": nx.karate_club_graph(),
    "scale-free": nx.barabasi_albert_graph(600, 4, seed=1),
    "sparse": nx.gnp_random_graph(400, 0.01, seed=3),          # several components, isolated nodes
    "self-loops": nx.Graph([(0, 0), (0, 1), (1, 2), (2, 0), (2, 3)]),
    "string labels": nx.relabel_nodes(nx.cycle_graph(30), str),
}
DIRECTED = {
    "random digraph": nx.gnp_random_graph(300, 0.03, seed=2, directed=True),
    "directed cycle": nx.cycle_graph(40, create_using=nx.DiGraph),
}


def outcome(fn):
    try:
        return fn()
    except Exception as e:  # noqa: BLE001 - the same error is the same outcome
        return type(e)


def same(name, G, *args, **kw):
    fn = getattr(nx, name)
    assert outcome(lambda: fn(G, *args, backend="flint", **kw)) == outcome(lambda: fn(G, *args, **kw))


@pytest.mark.parametrize("G", [*UNDIRECTED.values(), *DIRECTED.values()], ids=[*UNDIRECTED, *DIRECTED])
def test_centrality_and_cores(G):
    same("betweenness_centrality", G)
    same("betweenness_centrality", G, normalized=False, endpoints=True)
    same("betweenness_centrality", G, k=min(10, len(G)), seed=7)
    same("closeness_centrality", G)
    same("closeness_centrality", G, wf_improved=False)
    same("closeness_centrality", G, u=next(iter(G)))
    if nx.number_of_selfloops(G) == 0:
        same("core_number", G)


@pytest.mark.parametrize("G", UNDIRECTED.values(), ids=UNDIRECTED)
def test_clustering(G):
    first = next(iter(G))
    for name in ("triangles", "clustering", "transitivity", "average_clustering"):
        same(name, G)
    same("triangles", G, nodes=first)
    same("clustering", G, nodes=list(G)[:5])
    same("average_clustering", G, count_zeros=False)


def test_kernels_ran_natively():
    native = {name for (mod, name, sig), how in flintlang.jit_report().items() if how == "native"}
    assert native >= {"betweenness", "closeness", "triangles", "core_number"}


def test_declines_what_it_cannot_do():
    G = nx.karate_club_graph()
    assert isinstance(nx_flint.interface.BackendInterface.can_run("betweenness_centrality", (G,), {"weight": "w"}), str)
    assert isinstance(nx_flint.interface.BackendInterface.can_run("clustering", (G,), {"weight": "weight"}), str)
