export class PushRelabel{
    constructor(G, s, t){
        this.visited;
        this.labels;
        this.maxFlow = 0;
        this.G = G;
        this.S = s;
        this.T = t;
        this.N = 0;
        this.vertices = null;
    }
    
    
    initialize = () => {
        const S = this.S;
        S.setHeight(this.G.V());
        let adjS = this.G.adj(S.getId());
        adjS.forEach(edge => {
            let v = edge.other(S);
            S.setExcess(S.getExcess() - edge.getCapacity());
            v.setExcess(v.getExcess() + edge.getCapacity());
            edge.addResidualFlowTo(v, edge.getCapacity());
        })
    }
    
    /**
    * Pushes delta amount of flow from vertex u vertex v
    * @u (ExcessFlowVertex): The u vertex
    * @v (ExcessFlowVertex): The v vertex
    * @edge (ExcessFlowEdge): u to v edge
    * @delta (double): Amount of flow to be pushed
    */
    push = (u, v, edge) => {
        let delta = Math.min(u.getExcess(), edge.getResidualCapacityTo(v)); 
        u.setExcess(u.getExcess() - delta);
        v.setExcess(v.getExcess() + delta);
        edge.addResidualFlowTo(v, delta);
    }
    
    /**
     * Sets the height of vertex u to the minimum height
     * of all adjacent vertexes plus 1
     * @u {ExcessFlowVertex}: The Excess flow vertex whose height needs relabeling
     *
    */
    relabel = (u) => {
        let adjU = this.G.adj(u.getId());
        let minHeight = Number.MAX_VALUE;
        adjU.forEach(edge => {
            let v = edge.other(u);
            if(edge.getResidualCapacityTo(v) > 0){
                let vHeight = v.getHeight();
                minHeight = Math.min(minHeight, vHeight);
            }
        })
        u.setHeight(minHeight + 1);
    }
    
    discharge = (u) => {
        let adjU = this.G.adj(u.getId());
        let adjULength = adjU.length;
        let adjEdgeId = 0;
        while(u.getExcess() > 0){
            if(adjEdgeId > (adjULength - 1)){
                this.relabel(u);
                adjEdgeId = 0;
                continue;
            }
            let edge = adjU[adjEdgeId];
            let v = edge.other(u);
            if((edge.getResidualCapacityTo(v) > 0) && (u.getHeight() === v.getHeight() + 1)){
                this.push(u, v, edge);
                continue;
            }
            adjEdgeId++;
        }
    }
    
    computeMaxFlow = (isGlobalRelabelingActive) => {
        this.N = this.G.V();
        this.initialize();
        this.vertices = [ ...this.G.getVertices() ];
        let L = [ ...this.G.getVertices() ];
        console.log("This is the number of edges " + this.G.E());
        L.splice(L.findIndex((vertex) => {
            return (vertex.id === this.S.getId())
        }), 1);
        
        L.splice(L.findIndex((vertex) => {
            return (vertex.id === this.T.getId())
        }), 1);
        
        const verticesAmount = L.length;
        let currIndex = 0;
        let stepsCounter = 0;
        while(currIndex < verticesAmount){
            let u = L[currIndex];
            let oldHeight = u.getHeight();
            this.discharge(u);
            if(u.getHeight() > oldHeight){
                L.splice(0, 0, ...L.splice(currIndex, 1)); // Move current vertex to the beginning
                currIndex = 0;
                continue;
            }
            currIndex++;
            stepsCounter++;
            if(isGlobalRelabelingActive){
                if(stepsCounter % (5*this.G.E()) === 0){
                    this.globalRelabeling();
                    //console.log("Relabel performed")
                }
            }

        }
        console.log("This is the number of steps " + stepsCounter);
    }
    
    globalRelabeling = () => {
        for (let i = 0; i < this.N; i++) {
            this.vertices[i].setHeight(2 * this.N);
        }
        const visited = new Array(this.G.V()).fill(false);
        const Q = [];
        this.T.setHeight(0);
        visited[this.T.getId()] = true;
        Q.push(this.T);
        while(Q.length > 0){
            let u = Q.shift();
            let adjU = this.G.adj(u.getId());
            adjU.forEach(edge => {
                let v = edge.other(u);
                if(!visited[v.getId()] && edge.getResidualCapacityTo(u) > 0){
                    Q.push(v);
                    visited[v.getId()] = true;
                    let bef = v.getHeight();
                    //console.log("This is the  height before " + v.getHeight())
                    v.setHeight(u.getHeight() + 1);
                    /*
                    if(bef !== v.getHeight()){
                        console.log("The height changed bef " + bef + " after " + v.getHeight());
                    }
                    */
                    //console.log("This is the  height after " + v.getHeight())
                }else{
                    //console.log("This is the level " + v.getHeight());
                }
                //v.setHeight(this.N); 
            })
        }
        
        
        this.S.setHeight(this.N);
        visited[this.S.getId()] = true;
        Q.push(this.S);
        
        while(Q.length > 0){
            let u = Q.shift();
            let adjU = this.G.adj(u.getId());
            adjU.forEach(edge => {
                let v = edge.other(u);
                if(!visited[v.getId()] && edge.getResidualCapacityTo(u) > 0){
                    Q.push(v);
                    visited[v.getId()] = true;
                    let bef = v.getHeight();
                    //console.log("This is the  height before " + v.getHeight())
                    v.setHeight(u.getHeight() + 1);
                    /*
                    if(bef !== v.getHeight()){
                        console.log("The height changed bef " + bef + " after " + v.getHeight());
                    }
                    */
                    //console.log("This is the  height after " + v.getHeight())
                }else{
                    //console.log("This is the level " + v.getHeight());
                }
                //v.setHeight(this.N); 
            })
        }
    }

    
    getMaxFlow = () => {
        return this.T.getExcess();
    }
    
    /**
    * Performs a breadth first search in order to do the
    * segmentation labeling
    */
    label = () => {
        this.labels = new Array(this.G.V()).fill(-1);
        const Q = [];
        Q.push(this.S);
        this.labels[this.S] = 0;
        while(Q.length > 0){
            let u = Q.shift();
            let adjU = this.G.adj(u.getId());
            adjU.forEach(edge => {
                let v = edge.other(u);
                let vRes = edge.getResidualCapacityTo(v);
                if((this.labels[v.getId()] === -1) && vRes > 0){
                    Q.push(v);
                    this.labels[v.getId()] = 0;
                }
            })
        }
    }
    
    
    inCut = (v) => {
        return this.labels[v] > -1;
    }
}