import {ExcessFlowVertex} from "./ExcessFlowVertex.js";
export class ExcessFlowNetwork {
    constructor(V){
        this.v = V;
        this.e = 0;
        this.adjList = new Map(); // Residual graph in list representation
        this.vertices = [];
        for(let i = 0; i < V; i++){
            this.vertices.push(new ExcessFlowVertex(i, 0, 0));
        }
    }
    
    addEdge = (edge) => {
        const u = edge.from();
        const v = edge.to();
        if(!this.adjList.has(u.getId())){
            this.adjList.set(u.getId(), new Array());
        }
        if(!this.adjList.has(v.getId())){
            this.adjList.set(v.getId(), new Array());
        }
        this.adjList.get(u.getId()).push(edge);
        this.adjList.get(v.getId()).push(edge);
        this.e++;
    }
    
    /**
     * Returns an iterator with the vertices
     *
     *
    */
    getVertices = () => {
        return this.vertices;
    }
    
    V = () => {
        return this.v;
    }
    
    E = () => {
        return this.e;
    }
    
    adj = (vertex) => {
        return this.adjList.get(vertex);
    }
}