export class Dinic{
    constructor(G, s, t){
        this.visited;
        this.levels;
        this.maxFlow = 0
        this.G = G;
        this.s = s;
        this.t = t;
    }
    
    computeMaxFlow = () => {
        while(this.hasLevelGraph()){
            let pathMaxCap = 0;
            const next = new Array(this.G.V()).fill(0);
            while((pathMaxCap = this.hasLevelAugmentingPath1(this.s, next, Number.MAX_VALUE)) > 0){
                this.maxFlow += pathMaxCap;
            }
            /*
            while(pathMaxCap = this.hasLevelAugmentingPath() > 0){
                let v = this.t;
                while(v !== this.s){
                    let currentEdge = this.predecessors[v];
                    currentEdge.addResidualFlowTo(v, pathMaxCap);
                    v = currentEdge.other(v);
                }
                this.maxFlow += pathMaxCap;
            }
            */
        }
        /*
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
        */
    }
    hasLevelAugmentingPath = () => {
        const toEdgeCap = new Array(this.G.V()).fill(Number.MAX_VALUE);
        this.predecessors = new Array(this.G.V()).fill(null);
        const next = new Array(this.G.V()).fill(0);
        const Q = [];
        Q.push(this.s);
        while(Q.length > 0){
            let u = Q[Q.length -1];
            if(u === this.t){
                return toEdgeCap[u];
            }
            //let pathMaxCap = toEdgeCap[u];
            let adjU = this.G.adj(u);
            let adjULength = adjU.length;
            let isEdgeFound = false;
            for(; next[u] < adjULength; next[u]++){
                let edge = adjU[next[u]];
                let v = edge.other(u);
                let residualCap = edge.getResidualCapacityTo(v);
                if(this.levels[v] === (this.levels[u] + 1) &&  residualCap > 0){
                    toEdgeCap[v] = Math.min(toEdgeCap[v], residualCap);
                    Q.push(v);
                    //toEdgeCap[v] = pathMaxCap;
                    this.predecessors[v] = edge;
                    isEdgeFound = true;
                    break;
                }
            }
            if(!isEdgeFound){
                Q.pop();
                next[Q[Q.length -1]]++;
                this.predecessors[u] = null;
                toEdgeCap[u] = 0;
            }
        }
        return -1;
    }
    
    
    
    hasLevelAugmentingPath1 = (to, next, flow) => {
        if(to === this.t){
            return flow;
        }
        let adjU = this.G.adj(to);
        let adjULength = adjU.length;
        for(; next[to] < adjULength; next[to]++){
            let edge = adjU[next[to]];
            let v = edge.other(to);
            let residualCap = edge.getResidualCapacityTo(v);
            if(this.levels[v] === (this.levels[to] + 1) &&  residualCap > 0){
                let maxEdgeCap = this.hasLevelAugmentingPath1(v, next, Math.min(flow, residualCap));
                if(maxEdgeCap > 0){
                    edge.addResidualFlowTo(v, maxEdgeCap);
                    return maxEdgeCap;
                }
            }
        }
        return 0;
    }
    
    
    hasLevelGraph = () => {
        this.levels = new Array(this.G.V()).fill(-1);
        const Q = [];
        Q.push(this.s);
        this.levels[this.s] = 0;
        while(Q.length > 0){
            let u = Q.shift();
            let adjU = this.G.adj(u);
            adjU.forEach(edge => {
                let v = edge.other(u);
                if((this.levels[v] === -1) && edge.getResidualCapacityTo(v) > 0){
                    Q.push(v);
                    this.levels[v] = this.levels[u] + 1;
                }
            })
        }
        return (this.levels[this.t] > -1);
    }
    
    
    /*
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
    */
    
    getMaxFlow = () => {
        return this.maxFlow;
    }
    
    inCut = (v) => {
        return this.levels[v] > -1;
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