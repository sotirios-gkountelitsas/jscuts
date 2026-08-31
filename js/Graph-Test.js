//import {ExcessFlowVertex} from "./ExcessFlowVertex.js";
import {FlowEdge} from "./FlowEdge.js";
import {FlowNetwork} from "./FlowNetwork.js";
import {BoykovKolmogorov} from "./BoykovKolmogorov.js";





const A = 0;
const B = 1;
const C = 2;
const D = 3;
const E = 4;
const F = 5;
const G = 6;

/*
const A = new ExcessFlowVertex(0,0,0);
const B = new ExcessFlowVertex(1,0,0);
const C = new ExcessFlowVertex(2,0,0);
const D = new ExcessFlowVertex(3,0,0);
const E = new ExcessFlowVertex(4,0,0);
const F = new ExcessFlowVertex(5,0,0);
const G = new ExcessFlowVertex(6,0,0);
*/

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



const boykovKolmogorov = new BoykovKolmogorov(graph, A, G);
var tD0 = performance.now();
boykovKolmogorov.computeMaxFlow();
var tD1 = performance.now();


//console.log("This is the max flow ford fulkerson " + fordFulkerson.getMaxFlow() + " took " + (tF1 - tF0) + " milliseconds.");
console.log("This is the max flow pus relabel " + boykovKolmogorov.getMaxFlow() + " took " + (tD1 - tD0) + " milliseconds.");