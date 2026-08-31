export class Histogram{
    constructor(bins){
        this.bins = bins;
        this.binWidth = Math.floor(256/this.bins); 
        this.data = new Array(this.bins*this.bins*this.bins).fill(1);
    }
        
    train(image, seeds){
        let counter = 0;
        let R = -1;
        let G = -1;
        let B = -1;
        let offset = -1;
        
        for(let i = 0; i < image.length; i = i + 4){
            R = image[i + 0];
            G = image[i + 1];
            B = image[i + 2];
            if(seeds[i] === 255){
                offset = Math.floor(R/this.binWidth)*(this.bins*this.bins) + Math.floor(G/this.binWidth)*this.bins + Math.floor(B/this.binWidth);
                this.data[offset] += 1
                counter += 1;
            }
        }
        
        for(let i = 0; i < this.data.length; i++){
            this.data[i] = this.data[i] / counter;
            if(this.data[i] > 0.15){
                console.log("This is the bin value i " + i + " " + this.data[i]);
            }
            
        }
    }

            
    getLikelihood(R, G, B){
        let offset = Math.floor(R/this.binWidth)*(this.bins*this.bins) + Math.floor(G/this.binWidth)*this.bins + Math.floor(B/this.binWidth);
        return this.data[offset];
    }
}