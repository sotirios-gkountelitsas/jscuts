// Create the graph
export class ExcessFlowVertex { 
  constructor(id, height, excess) { 
    this.id = id;
    this.h = height;
    this.e = excess;
  }
  
  getId = () => {
    return this.id; 
  }
  
  getHeight = () => {
    return this.h; 
  }
  
  getExcess = () => {
    return this.e; 
  }
  
  setVertex = (vertex) => {
    this.v = vertex; 
  }
  
  setHeight = (height) => {
    this.h = height; 
  }
  
  setExcess = (excess) => {
    this.e = excess;
  }
}