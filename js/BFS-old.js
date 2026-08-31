// Create the graph
G = [];

G[0] = [];
G[1] = [];
G[2] = [];
G[3] = [];
G[4] = [];
G[5] = [];
G[6] = [];
G[7] = [];

G[0] = [1,4];
G[1] = [0,5];
G[2] = [3,5,6];
G[3] = [2,6,7];
G[4] = [0];
G[5] = [1,2,6];
G[6] = [2,3,7];
G[7] = [3,6];


// Initialize the enum
E_Color = {
    WHITE: 0,
    GRAY: 1,
    BLACK: 2
}

bfs = (G, s) => {
    colors = [];
    distances = [];
    predecessors = [];
    for(let i = 0; i < G.length; i++){
        colors.push(E_Color.WHITE);
        distances.push(Number.MAX_VALUE);
        predecessors.push(null);
    }
    
    colors[s] = E_Color.GRAY;
    distances[s] = 0;
    predecessors[s] = null;
    Q = [];
    Q.push(s)
    while(Q.length > 0){
        let u = Q.pop()
        let adjU = G[u];
        adjU.forEach(v => {
            if(colors[v] === E_Color.WHITE){
                colors[v] = E_Color.GRAY;
                distances[v] = distances[u] + 1;
                predecessors[v] = u
                Q.push(v);
            }
        })
        colors[u] = E_Color.BLACK;
    }
}

bfs(G, 1);