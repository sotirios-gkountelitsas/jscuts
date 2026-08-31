export class FordFulkerson{
    constructor(G, s, t){
        this.visited;
        this.predecessors;
        this.maxFlow = 0
        this.G = G;
        this.s = s;
        this.t = t;
    }
    
    computeMaxFlow = () => {
        this.maxFlow = 0;
        while(this.hasAugmentingPath(this.G, this.s, this.t)){
            let pathMaxCap = Number.MAX_VALUE;
            let v = this.t
            while(v !== this.s){
                let currentEdge = this.predecessors[v];
                pathMaxCap = Math.min(pathMaxCap, currentEdge.getResidualCapacityTo(v));
                v = currentEdge.other(v);
            }
            
            v = this.t;
            while(v !== this.s){
                let currentEdge = this.predecessors[v];
                currentEdge.addResidualFlowTo(v, pathMaxCap);
                v = currentEdge.other(v);
            }
            this.maxFlow += pathMaxCap;
        }
    }
    
    hasAugmentingPath = (G, s, t) => {
        this.visited =  new Array(G.V()).fill(false);
        this.predecessors = new Array(G.V()).fill(null);
        
        const Q = [];
        Q.push(s);
        this.visited[s] = true;
        while(Q.length > 0){
            let u = Q.shift();
            let adjU = G.adj(u);
            adjU.forEach(edge => {
                let v = edge.other(u);
                if(!this.visited[v] && edge.getResidualCapacityTo(v) > 0){
                    this.visited[v] = true;
                    this.predecessors[v] = edge;
                    Q.push(v);
                }
            })
        }
        return this.visited[t];
    }
    
    getMaxFlow = () => {
        return this.maxFlow;
    }
    
    inCut = (v) => {
        return this.visited[v];
    }
} 




// Create the graph
/*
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
*/