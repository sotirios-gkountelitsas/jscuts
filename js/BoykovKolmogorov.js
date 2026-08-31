import { ENodeAffiliation } from "./Enums/ENodeAffiliation.js";

export class BoykovKolmogorov {
  constructor(G, s, t) {
    this.maxFlow = 0;
    this.G = G;
    this.s = s;
    this.t = t;
    this.predecessors = [];
    this.activeNodes = [];
    this.orphans = [];
    this.affiliations = new Map();
    this.parents = new Map();
  }

  initialize = () => {
    const nodesAmount = this.G.V();
    for (let i = 0; i < this.G.V(); i++) {
      this.affiliations.set(i, ENodeAffiliation.FREE);
      this.parents.set(i, null);
    }
    this.affiliations.set(this.s, ENodeAffiliation.SOURCE);
    this.affiliations.set(this.t, ENodeAffiliation.SINK);
    this.activeNodes.push(this.s);
    this.activeNodes.push(this.t);
  };

  computeMaxFlow = () => {
    this.initialize();
    let path = null;
    while ((path = this.growth()) !== null) {
      this.augmentation(path);
      this.adoption();
    }
  };

  growth = () => {
    let path = null;
    //const SPath = [];
    //const TPath = [];
    //this.predecessors = new Array(this.G.V()).fill(null);
    while (this.activeNodes.length > 0) {
      const p = this.activeNodes[0];
      let affiliationP = this.affiliations.get(p);
      const adjP = this.G.adj(p);
      for (let i = 0; i < adjP.length; i++) {
        const edge = adjP[i];
        let q = edge.other(p);

        if (affiliationP === ENodeAffiliation.SOURCE) {
          if (edge.getResidualCapacityTo(q) > 0) {
            if (this.affiliations.get(q) === ENodeAffiliation.FREE) {
              this.affiliations.set(q, affiliationP);
              //this.parents.set(q, p);
              this.parents.set(q, {
                parent: p,
                edge: edge,
              });
              this.activeNodes.push(q);
              //this.predecessors[q] = edge;
            }

            if (
              affiliationP !== ENodeAffiliation.FREE && // Do I need this check
              affiliationP !== this.affiliations.get(q)
            ) {
              // construct path
              /*
              console.log("S tree parents");
              const SPath = [];
              let tmpParent = p;
              while (tmpParent !== null) {
                SPath.push(tmpParent);
                console.log(tmpParent);
                tmpParent = this.parents.get(tmpParent);
              }

              console.log("T tree parents");
              tmpParent = q;
              const TPath = [];
              while (tmpParent !== null) {
                TPath.push(tmpParent);
                console.log(tmpParent);
                tmpParent = this.parents.get(tmpParent);
              }
              const pathNodes = [...SPath.reverse(), ...TPath];
              for (let i = 0; i < pathNodes.length - 1; i++) {
                const edge = this.G.getEdge(pathNodes[i], pathNodes[i + 1]);
                console.log(edge);
                path.push(edge);
              }
              //SPath.reverse().concat(TPath);
              console.log(path);
              */
              path = {
                sNode: p,
                tNode: q,
                edge,
              };
              return path;
            }
          }
        }

        if (affiliationP === ENodeAffiliation.SINK) {
          if (edge.getResidualCapacityTo(p) > 0) {
            if (this.affiliations.get(q) === ENodeAffiliation.FREE) {
              this.affiliations.set(q, affiliationP);
              //this.parents.set(q, p);
              this.parents.set(q, {
                parent: p,
                edge: edge,
              });
              this.activeNodes.push(q);
              //this.predecessors[p] = edge;
            }

            if (
              affiliationP !== ENodeAffiliation.FREE && // Do I need this check
              affiliationP !== this.affiliations.get(q)
            ) {
              /*
              // construct path
              console.log("S tree parents");
              const SPath = [];
              let tmpParent = q;
              while (tmpParent !== null) {
                SPath.push(tmpParent);
                console.log(tmpParent);
                tmpParent = this.parents.get(tmpParent);
              }

              console.log("T tree parents");
              tmpParent = p;
              const TPath = [];
              while (tmpParent !== null) {
                TPath.push(tmpParent);
                console.log(tmpParent);
                tmpParent = this.parents.get(tmpParent);
              }
              const pathNodes = [...SPath.reverse(), ...TPath];
              for (let i = 0; i < pathNodes.length - 1; i++) {
                const edge = this.G.getEdge(pathNodes[i], pathNodes[i + 1]);
                console.log(edge);
                path.push(edge);
              }
              //SPath.reverse().concat(TPath);
              console.log(path);
              */
              // construct path
              path = {
                sNode: q,
                tNode: p,
                edge,
              };
              return path;
            }
          }
        }
        /*
                if(edge.getResidualCapacityTo(q) > 0){
                    if(this.affiliations.get(q) === ENodeAffiliation.FREE){
                        this.affiliations.set(q, this.affiliations.get(p));
                        this.parents.set(q, this.parents.get(p));
                        this.activeNodes.push(q);
                        
                        if(!isSourceEdgeStored && this.affiliations.get(p) === ENodeAffiliation.SOURCE){
                            SPath.push(edge);
                            isSourceEdgeStored = true;
                        }
                        
                        if(!isSinkEdgeStored && this.affiliations.get(p) === ENodeAffiliation.SINK){
                            TPath.push(edge);
                            isSinkeEdgeStored = true;
                        }
                    }
                    
                    if(this.affiliations.get(q) !== ENodeAffiliation.FREE
                        && this.affiliations.get(p) !== this.affiliations.get(q)
                    ){
                        // construct path
                        return path = [...SPath, ...TPath];
                    }
                }
                */
      }

      this.activeNodes.shift();
    }
    return path;
  };

  /**
   * The edges of the path are augmented by
   * the maximum flow possible
   * path: array containing the edges belonging to the path
   */
  augmentation = (path) => {
    // Find the maximum flow
    //let pathMaxCap = Number.MAX_VALUE;
    /*
    let q = this.t;
    path.forEach((edge) => {
      const q = edge.to();
      pathMaxCap = Math.min(pathMaxCap, edge.getResidualCapacityTo(q));
    });
    */
    let sPathMax = Number.MAX_VALUE;
    let child = path.sNode;
    let parent = this.parents.get(child);
    const SPath = [];
    SPath.push(child);
    while (parent !== null) {
      SPath.push(parent.parent);
      console.log("sParent " + parent.parent + " sChild " + child);
      sPathMax = Math.min(sPathMax, parent.edge.getResidualCapacityTo(child));
      child = parent.parent;
      parent = this.parents.get(child);
    }

    let tPathMax = Number.MAX_VALUE;
    child = path.tNode;
    parent = this.parents.get(child);
    const TPath = [];
    TPath.push(child);
    while (parent !== null) {
      TPath.push(parent.parent);
      console.log("tParent " + parent.parent + " tChild " + child);
      tPathMax = Math.min(
        tPathMax,
        parent.edge.getResidualCapacityTo(parent.parent)
      );
      child = parent.parent;
      parent = this.parents.get(child);
    }

    const pathNodes = [...SPath.reverse(), ...TPath];
    console.log(pathNodes);

    let pathMaxCap = Math.min(
      tPathMax,
      sPathMax,
      path.edge.getResidualCapacityTo(path.tNode)
    );

    console.log(
      "This is the residual capacity of the connection edge " +
        path.edge.getResidualCapacityTo(path.tNode)
    );

    path.edge.addResidualFlowTo(path.tNode, pathMaxCap);

    child = path.sNode;
    parent = this.parents.get(child);
    while (parent !== null) {
      //SPath.push(tmpParent);
      console.log("sParent " + parent.parent + " sChild " + child);
      parent.edge.addResidualFlowTo(child, pathMaxCap);
      if (parent.edge.getResidualCapacityTo(child) === 0) {
        this.parents.set(child, null);
        this.orphans.push(child);
      }

      child = parent.parent;
      parent = this.parents.get(child);
    }

    child = path.tNode;
    parent = this.parents.get(child);
    while (parent !== null) {
      //SPath.push(tmpParent);
      console.log("tParent " + parent.parent + " tChild " + child);
      parent.edge.addResidualFlowTo(parent.parent, pathMaxCap);
      if (parent.edge.getResidualCapacityTo(parent.parent) === 0) {
        this.parents.set(child, null);
        this.orphans.push(child);
      }
      child = parent.parent;
      parent = this.parents.get(child);
    }

    /*
    path.forEach((edge) => {
      const q = edge.to();
      edge.addResidualFlowTo(q, pathMaxCap);
      if (edge.getResidualCapacityTo(q) === 0) {
        // Edge is saturated
        const p = edge.other(q);
        if (
          this.affiliations.get(p) === ENodeAffiliation.SOURCE &&
          this.affiliations.get(q) === ENodeAffiliation.SOURCE
        ) {
          this.parents.set(q, null);
          this.orphans.push(q);
        }

        if (
          this.affiliations.get(p) === ENodeAffiliation.SINK &&
          this.affiliations.get(q) === ENodeAffiliation.SINK
        ) {
          this.parents.set(p, null);
          this.orphans.push(p);
        }
      }
    });
    */
    this.maxFlow += pathMaxCap;
  };

  /**
   * All orphan nodes are processed until
   * array becomes empty
   *
   */
  adoption = () => {
    while (this.orphans.length > 0) {
      const p = this.orphans.pop();
      const adjP = this.G.adj(p);
      if (!this.findValidParent(p, adjP)) {
        adjP.forEach((edge) => {
          const q = edge.other(p);
          if (this.affiliations.get(p) === this.affiliations.get(q)) {
            if (edge.getResidualCapacityTo(p) > 0) {
              this.activeNodes.push(q);
            }

            if (
              this.parents.get(q) !== null &&
              this.parents.get(q).parent === p
            ) {
              this.orphans.push(q);
              this.parents.set(q, null);
            }
          }
        });

        this.affiliations.set(p, ENodeAffiliation.FREE);
        this.activeNodes = this.activeNodes.filter((node) => node !== p);
      }
    }
  };

  findValidParent = (p, adjP) => {
    let retVal = false;
    for (let i = 0; i < adjP.length; i++) {
      const edge = adjP[i];
      const q = edge.other(p);
      if (
        this.affiliations.get(p) === this.affiliations.get(q) &&
        edge.getResidualCapacityTo(p) > 0 &&
        this.findRoot(p) !== null
      ) {
        //this.parents.set(p, q);
        this.parents.set(p, {
          parent: q,
          edge: edge,
        });
        retVal = true;
        break;
      }
    }

    return retVal;
  };

  /**
   * Finds the origin of the node p
   * p: Id of the node whose origin needs to be found
   */
  findRoot = (p) => {
    let child = p;
    let root = this.parents.get(p);
    while (root !== null && child !== root.parent) {
      child = root.parent;
      root = this.parents.get(child);
    }
    return root;
  };

  /*
    computeMaxFlow = () => {
        while(this.hasLevelGraph()){
            let pathMaxCap = 0;
            const next = new Array(this.G.V()).fill(0);
            while((pathMaxCap = this.hasLevelAugmentingPath1(this.s, next, Number.MAX_VALUE)) > 0){
                this.maxFlow += pathMaxCap;
            }
            
            while(pathMaxCap = this.hasLevelAugmentingPath() > 0){
                let v = this.t;
                while(v !== this.s){
                    let currentEdge = this.predecessors[v];
                    currentEdge.addResidualFlowTo(v, pathMaxCap);
                    v = currentEdge.other(v);
                }
                this.maxFlow += pathMaxCap;
            }
            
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
        
    }
    */
  /*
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
    */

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
  };

  inCut = (v) => {
    return this.levels[v] > -1;
  };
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
