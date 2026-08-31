import {FlowEdge} from "./FlowEdge.js";
import {FordFulkerson} from "./BFS.js";
import {Histogram} from "./RegionModel.js";
import {Dinic} from "./Dinic.js";


// Create the graph
class Tuple extends Array { 
  constructor(...items) { 
    super(...items); 
    Object.freeze(this);
  } 
}

class FlowNetwork {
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
}
/*
class Graph {
    constructor(nodes, edges){
        this._nodes = nodes;
        this._edges = edges
    }
    
    adjList(){
        let adjList = {};
        for(let i = 0; i < this._nodes.length; i++){
            adjList[i] = [];
        }
        
        for(let i = 0; i < this._edges.length; i++){
            let [node0, node1] = this._edges[i];
            adjList[parseInt(node0)].push(parseInt(node1));
            adjList[parseInt(node1)].push(parseInt(node0));
        }
        
        return adjList;
    }
    
    adjMat(){
        let adjMat = [];
        for(let i = 0; i < this._nodes.length; i++){
            adjMat[i] = [];
            for(let j = 0; j < this._nodes.length; j++){
                adjMat[i].push(0);
            }
        }
        
        for(let i = 0; i < this._edges.length; i++){
            let [node0, node1] = this._edges[i];
            adjMat[parseInt(node0)][parseInt(node1)] += 1;
            adjMat[parseInt(node1)][parseInt(node0)] += 1;
        }
        return adjMat;
    }
}
*/
const A = 0;
const B = 1;
const C = 2;
const D = 3;
const E = 4;
const F = 5;
const G = 6;

const graph = new FlowNetwork(7);
// AB -> 3
graph.addEdge(new FlowEdge(A, B, 3));
// AD -> 3
graph.addEdge(new FlowEdge(A, D, 3));
// BC -> 4
graph.addEdge(new FlowEdge(B, C, 4));
// CA -> 3
graph.addEdge(new FlowEdge(C, A, 3));
// CD -> 1
graph.addEdge(new FlowEdge(C, D, 1));
// CE -> 2
graph.addEdge(new FlowEdge(C, E, 2));
// DE -> 2
graph.addEdge(new FlowEdge(D, E, 2));
// DF -> 6
graph.addEdge(new FlowEdge(D, F, 6));
// EB -> 1
graph.addEdge(new FlowEdge(E, B, 1));
// EG -> 1
graph.addEdge(new FlowEdge(E, G, 1));
// FG -> 9
graph.addEdge(new FlowEdge(F, G, 9));


/*
const fordFulkerson = new FordFulkerson(graph, A, G);
var tF0 = performance.now();
fordFulkerson.computeMaxFlow();
var tF1 = performance.now();
*/



const dinic = new Dinic(graph, A, G);
var tD0 = performance.now();
dinic.computeMaxFlow();
var tD1 = performance.now();


//console.log("This is the max flow ford fulkerson " + fordFulkerson.getMaxFlow() + " took " + (tF1 - tF0) + " milliseconds.");
console.log("This is the max flow dinic " + dinic.getMaxFlow() + " took " + (tD1 - tD0) + " milliseconds.");



/*
const nodes = [0, 1, 2];
const edges = [ new Tuple(1,0), new Tuple(1, 2), new Tuple(2, 0)];
const G = new Graph(nodes, edges);
console.log("This is the adjacency List " + G.adjList());
console.log("This is the adjacency Matrix " + G.adjMat());

const tmpEdge = new FlowEdge(0, 1, 7);
console.log("This is from " + tmpEdge.from());
console.log("This is to " + tmpEdge.to());
console.log("This is get capacity " + tmpEdge.getCapacity());
tmpEdge.addResidualFlowTo(1, 3);
console.log("This is the current flow " + tmpEdge.getFlow());
console.log("This is the residual capacity to 1 " + tmpEdge.getResidualCapacityTo(1));
console.log("This is the residual capacity to 0 " + tmpEdge.getResidualCapacityTo(0));
*/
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