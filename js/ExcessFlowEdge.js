// Create the graph
export class ExcessFlowEdge { 
  constructor(u, v, capacity) { 
    this.u = u;
    this.v = v;
    this.capacity = capacity;
    this.flow = 0;
  }
  
  from = () => {
    return this.u; 
  }
  
  to = () => {
    return this.v; 
  }
  
  getCapacity = () => {
    return this.capacity; 
  }
  
  getFlow = () => {
    return this.flow; 
  }
  
  other = (vertex) => {
    if(this.u.getId() === vertex.getId()){
        return this.v;
    }else if(this.v.getId() === vertex.getId()){
        return this.u;
    }else{
        console.error("Other: invalid vertex");
    }
  }
  
  getResidualCapacityTo = (vertex) => {
    if(this.u.getId() === vertex.getId()){
        return this.flow;
    }else if(this.v.getId() === vertex.getId()){
        return (this.capacity - this.flow);
    }else{
        console.error("Other: invalid vertex");
    }
  }
  
  addResidualFlowTo = (vertex, delta) => {
    if(this.u.getId() === vertex.getId()){
        this.flow -= delta;
    }else if(this.v.getId() === vertex.getId()){
        this.flow += delta;
    }else{
        console.error("Other: invalid vertex");
    }
  }
}