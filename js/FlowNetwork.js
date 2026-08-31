export class FlowNetwork {
    constructor(V){
        this.v = V;
        this.e = 0;
        this.adjList = {}; // Residual graph in list representation
        for(let i = 0; i < this.v; i++){
            this.adjList[i] = [];
        }
    }
    
    addEdge = (edge) => {
        const u = edge.from();
        const v = edge.to();
        this.adjList[u].push(edge);
        this.adjList[v].push(edge);
        this.e++;
    }
    
    V = () => {
        return this.v;
    }
    
    E = () => {
        return this.e;
    }
    
    adj = (vertex) => {
        return this.adjList[vertex];
    }
    
    getEdge = (u, v) => {
        for(let i = 0; i < this.adjList[u].length; i++){
            const edge = this.adjList[u][i];
            if(edge.to() === v){
                return edge;
            }
        }
        return null;
    }
}