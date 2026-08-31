import { ImgReader } from "./ImgReader.js";
import { EColor } from "./Enums/EColors.js";
import { ExcessFlowVertex } from "./ExcessFlowVertex.js";
import { ExcessFlowEdge } from "./ExcessFlowEdge.js";
import { ExcessFlowNetwork } from "./ExcessFlowNetwork.js";
import { Histogram } from "./RegionModel.js";
import { PushRelabel} from "./PushRelabel.js";

// Config
const CONFIG = {
  DEBUG: true,
};

// Constants
const CONSTANTS = {
  RIGHT_CLICK: 2,
  SEGMENT_URL: "http://127.0.0.1:5000//api/classify-img",
  LINE_WIDTH: 2,
  SIGMA: 30
};

// Private variables
let imgImportBtn, // HTMLElement for the reading image button
  segmentImgBtn, // HTMLElement for the segment image button
  resetImgBtn, // HTMLElement for the reset image button
  imgCanvas, // HTMLElement for the image canvas
  fgSeedsCanvas, // HTMLElement for the foreground seeds canvas
  bgSeedsCanvas, // HTMLElement for the background seeds canvas
  resultCanvas, // HTMLElement for the result canvas
  foregroundSeedRadio, //HTMLElement for the foreground radio button
  backgroundSeedRadio, // HTMLElement for the background radio button
  prevPos, // Variable for the last position of the mouse
  currPos, // Variable for the current position of the mouse
  originalImg, // Variable for the image data before the strokes
  fgSeeds, // Variable for the foreground seeds
  bgSeeds, // Variable for the background seeds
  activeSeedColor, // Variable for the active seed color(Foreground green, Background red)
  drawFlag, // Variable for activating/disabling drawing mode
  ctx; // Variable containing the context of canvas



/*********************
 * Private functions
 *********************/
/**
 * Translates the mouse coordinates to
 * canvas coordinates
 * @param {object} canvas: HTMLElement for the canvas
 * @param {int} clientX : Mouse x coordinate
 * @param {int} clientY: Mouse y coordinate
 * @returns
 */
const getMousePos = (canvas, clientX, clientY) => {
  var rect = canvas.getBoundingClientRect();
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
};

/**
 *
 * @param {object} prevPos: last x,y canvas coordinates
 * @param {object} currPos: current x,y canvas coordinates
 * @param {int} lineWidth: width of the stroke
 * @param {HEX} color: color of the stroke
 */
const draw = (prevPos, currPos, lineWidth, color) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(prevPos.x, prevPos.y);
  ctx.lineTo(currPos.x, currPos.y);
  ctx.stroke();
  ctx.closePath();
};

/**
 * Computes the foreground and background seeds
 * based on the strokes on the canvas
 * @param {*} event
 */
const computeSeeds = (imgData, fgSeeds, bgSeeds) => {
  let R = 0;
  let G = 0;
  let B = 0;

  for (let i = 0; i < imgData.data.length; i = i + 4) {
    R = imgData.data[i + 0];
    G = imgData.data[i + 1];
    B = imgData.data[i + 2];

    // If pixel is green it belongs to the foreground seeds
    if (R == 0 && G == 255 && B == 0) {
      fgSeeds[i + 0] = G;
      fgSeeds[i + 1] = G;
      fgSeeds[i + 2] = G;
    } else if (R == 255 && G == 0 && B == 0) {
      // If pixel is red it belongs to the background seeds
      bgSeeds[i + 0] = R;
      bgSeeds[i + 1] = R;
      bgSeeds[i + 2] = R;
    }

    // Set alpha
    fgSeeds[i + 3] = 255;
    bgSeeds[i + 3] = 255;
  }
};

/**
 * Sets the active seed color based on
 * the value of the foreground/background
 * radio buttons
 *
 */
const initSettings = () => {
  activeSeedColor = EColor.GREEN;
  if (backgroundSeedRadio.checked) {
    activeSeedColor = EColor.RED;
  }
};

/**
 * Adds event listeners to the elements of the page
 */
const addEventListeners = () => {
  // On mouse down
  imgCanvas.addEventListener("mousedown", onMouseDown);
  // On mouse up
  imgCanvas.addEventListener("mouseup", onMouseUp);
  // On mouse move
  imgCanvas.addEventListener("mousemove", onMouseMove);

  foregroundSeedRadio.addEventListener("change", onForegroundSeedChosen);
  backgroundSeedRadio.addEventListener("change", onBackgroundSeedChosen);

  resetImgBtn.addEventListener("click", onResetImg);
  segmentImgBtn.addEventListener("click", onSegmentImg);
};

/**
 * Removes event listeners
 */
const removeEventListeners = () => {
  // On mouse down
  imgCanvas.removeEventListener("mousedown", onMouseDown);
  // On mouse up
  imgCanvas.removeEventListener("mouseup", onMouseUp);
  // On mouse move
  imgCanvas.removeEventListener("mousemove", onMouseMove);

  foregroundSeedRadio.removeEventListener("change", onForegroundSeedChosen);
  backgroundSeedRadio.removeEventListener("change", onBackgroundSeedChosen);

  resetImgBtn.removeEventListener("click", onResetImg);
  segmentImgBtn.removeEventListener("click", onSegmentImg);
};

/**
 * Initializes the app.
 */
const initApp = () => {
  imgImportBtn = document.getElementById("import-img-btn");
  segmentImgBtn = document.getElementById("btn-segment-img");
  resetImgBtn = document.getElementById("btn-reset-img");
  imgCanvas = document.getElementById("img-canvas");
  fgSeedsCanvas = document.getElementById("fg-seeds-canvas");
  bgSeedsCanvas = document.getElementById("bg-seeds-canvas");
  resultCanvas = document.getElementById("result-canvas");
  foregroundSeedRadio = document.getElementById("fg-seed");
  backgroundSeedRadio = document.getElementById("bg-seed");

  ctx = imgCanvas.getContext("2d");
  activeSeedColor = EColor.NONE;
  drawFlag = false;

  imgImportBtn.addEventListener("change", onImportImgChange);
};

/****************
 * Callbacks
 ****************/
/**
 * Callback for the rest image button
 * It restores the canvas to its original
 * state before the strokes
 * @param {object} event
 */
const onResetImg = (event) => {
  ctx.putImageData(originalImg, 0, 0);
};

/**
 * Callback for the mouse up event
 * It deactivates drawing mode
 */
const onMouseUp = (event) => {
  drawFlag = false;
};

/**
 * Callback for the mouse down event
 * It activates drawing mode, initializes
 * position variables and draws the first
 * stroke. If right click is pressed then it returns
 * @param {*} event
 * @returns
 */
const onMouseDown = (event) => {
  if (event.button === CONSTANTS.RIGHT_CLICK) {
    return;
  }

  drawFlag = true;
  currPos = getMousePos(imgCanvas, event.clientX, event.clientY);
  prevPos = currPos;
  draw(prevPos, currPos, CONSTANTS.LINE_WIDTH, activeSeedColor);
};

/**
 * Callback for the mouse move event
 * Updates last and current position
 * and draws the strokes based on the
 * active seed color
 * @param {*} event
 */
const onMouseMove = (event) => {
  if (drawFlag) {
    prevPos = currPos;
    currPos = getMousePos(imgCanvas, event.clientX, event.clientY);
    draw(prevPos, currPos, CONSTANTS.LINE_WIDTH, activeSeedColor);
  }
};

/**
 * Callback for the foreground seed radio button
 * It changes the stroke color to that of the foreground
 * i.e green
 * @param {object} event
 */
const onForegroundSeedChosen = (event) => {
  activeSeedColor = EColor.GREEN;
  if (CONFIG.DEBUG) {
    console.log("OnForegroundSeedChosen: Foreground seed chosen");
  }
};

/**
 * Callback for the background seed radio button
 * It changes the stroke color to that of the background
 * i.e red
 * @param {object} event
 */
const onBackgroundSeedChosen = (event) => {
  activeSeedColor = EColor.RED;
  if (CONFIG.DEBUG) {
    console.log("OnBackgroundSeedChosen: Background seed chosen");
  }
};


const onRecompute = () => {
  const imgData = ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
  computeSeeds(imgData, fgSeeds, bgSeeds);
  let tmpCanvas = document.createElement('canvas');
  tmpCanvas.width = imgCanvas.width;
  tmpCanvas.height = imgCanvas.height;
  let tmpCtx = tmpCanvas.getContext("2d");
  // Original image to b64
  tmpCtx.putImageData(originalImg, 0, 0);
  let b64OriginalImage = tmpCanvas.toDataURL();
  // Foreground seeds to b64
  let fgSeedsImageData = new ImageData(
    fgSeeds,
    imgCanvas.width,
    imgCanvas.height
  );
  tmpCtx.putImageData(fgSeedsImageData, 0, 0);
  let b64FgSeeds = tmpCanvas.toDataURL();
  // Background seeds to b64
  let bgSeedsImageData = new ImageData(
    bgSeeds,
    imgCanvas.width,
    imgCanvas.height
  );
  tmpCtx.putImageData(bgSeedsImageData, 0, 0);
  let b64BgSeeds = tmpCanvas.toDataURL();
  
  fgSeedsCanvas.getContext("2d").putImageData(fgSeedsImageData, 0, 0);
  bgSeedsCanvas.getContext("2d").putImageData(bgSeedsImageData, 0, 0);
  
  const fgHistogram = new Histogram(16);
  const bgHistogram = new Histogram(16);
  
  fgHistogram.train(originalImg.data, fgSeeds);
  bgHistogram.train(originalImg.data, bgSeeds);

  const segResult = new Uint8ClampedArray(imgCanvas.width * imgCanvas.height * 4); //background seeds array

  
  let amountOfNodes = (imgCanvas.width * imgCanvas.height) + 2;
  const graph = new ExcessFlowNetwork(amountOfNodes);
  const eFlowVertices = graph.getVertices();
  const S = eFlowVertices[amountOfNodes - 1];//new ExcessFlowVertex(amountOfNodes - 1, 0, 0);
  const T = eFlowVertices[amountOfNodes - 2];//new ExcessFlowVertex(amountOfNodes - 2, 0, 0);

  for (let i = 0; i < originalImg.data.length; i = i + 4) {
    let rIndex = i + 0;
    let gIndex = i + 1;
    let bIndex = i + 2;
    let alphaIndex = i + 3;
    
    let R = originalImg.data[rIndex];
    let G = originalImg.data[gIndex];
    let B = originalImg.data[bIndex];
    
    
    let tWeightForeground = 0;
    let tWeightBackground = 0;
    
    if(fgSeeds[i] === 255){
        tWeightForeground = 255;
        tWeightBackground = 0;
    }else if (bgSeeds[i] === 255){
        tWeightForeground = 0;
        tWeightBackground = 255;
    }else{
        tWeightForeground = -Math.log(bgHistogram.getLikelihood(R, G, B));
        tWeightBackground = -Math.log(fgHistogram.getLikelihood(R, G, B));
    }
    
    graph.addEdge(new ExcessFlowEdge(S, eFlowVertices[Math.floor(i/4)], tWeightForeground));
    graph.addEdge(new ExcessFlowEdge(eFlowVertices[Math.floor(i/4)], T, tWeightBackground));
    let row = Math.floor( (i/4) / imgCanvas.width);
    let col = ((i/4) % imgCanvas.height);
    if (row < imgCanvas.height - 1 && col < imgCanvas.width - 1){
        let rRightIndex = rIndex + 4; 
        let gRightIndex = gIndex + 4;
        let bRightIndex = bIndex + 4;
        let rBottomIndex = rIndex + imgCanvas.width*4; 
        let gBottomIndex = gIndex + imgCanvas.width*4;
        let bBottomIndex = bIndex + imgCanvas.width*4;
        let rRightDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rRightIndex]), 2);
        let gRightDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gRightIndex]), 2);
        let bRightDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bRightIndex]), 2);
        let rBottomDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rBottomIndex]), 2);
        let gBottomDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gBottomIndex]), 2);
        let bBottomDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bBottomIndex]), 2);
        
        let rightSum = rRightDiff + gRightDiff + bRightDiff;
        let bottomSum = rBottomDiff + gBottomDiff + bBottomDiff;
        
        
        let weightRight = 50*Math.exp(-1*rightSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));
        let weightBottom = 50*Math.exp(-1*bottomSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));
        

        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rIndex / 4, 0, 0], eFlowVertices[rRightIndex / 4], weightRight));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rRightIndex / 4], eFlowVertices[rIndex / 4], weightRight));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rIndex / 4], eFlowVertices[rBottomIndex / 4] , weightBottom));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rBottomIndex / 4], eFlowVertices[rIndex / 4], weightBottom));
    }
    

    
  }
  
    const pushRelabel = new PushRelabel(graph, S, T);
    var tF0 = performance.now();
    pushRelabel.computeMaxFlow(true);
    var tF1 = performance.now();
    
    console.log("This is the max flow push relabel with global relabeling " + pushRelabel.getMaxFlow() + " took " + (tF1 - tF0) + " milliseconds.");
    
    
    pushRelabel.label();
    
    for (let i = 0; i < originalImg.data.length; i = i + 4) {
        if(pushRelabel.inCut(i/4)){
            segResult[i + 0] = originalImg.data[i + 0];
            segResult[i + 1] = originalImg.data[i + 1];
            segResult[i + 2] = originalImg.data[i + 2];
        }
        segResult[i + 3] = 255;
    }
  
  
  let resultImageData = new ImageData(
    segResult,
    imgCanvas.width,
    imgCanvas.height
  );
  
  resultCanvas.getContext("2d").putImageData(resultImageData, 0, 0);
  
}
/**
 * Callback for the segment image button.
 * It sends the image data along with the seeds to the backend
 * @param {*} event
 */
const onSegmentImg = (event) => {
  const imgData = ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
  computeSeeds(imgData, fgSeeds, bgSeeds);
  let tmpCanvas = document.createElement('canvas');
  tmpCanvas.width = imgCanvas.width;
  tmpCanvas.height = imgCanvas.height;
  let tmpCtx = tmpCanvas.getContext("2d");
  // Original image to b64
  tmpCtx.putImageData(originalImg, 0, 0);
  let b64OriginalImage = tmpCanvas.toDataURL();
  // Foreground seeds to b64
  let fgSeedsImageData = new ImageData(
    fgSeeds,
    imgCanvas.width,
    imgCanvas.height
  );
  tmpCtx.putImageData(fgSeedsImageData, 0, 0);
  let b64FgSeeds = tmpCanvas.toDataURL();
  // Background seeds to b64
  let bgSeedsImageData = new ImageData(
    bgSeeds,
    imgCanvas.width,
    imgCanvas.height
  );
  tmpCtx.putImageData(bgSeedsImageData, 0, 0);
  let b64BgSeeds = tmpCanvas.toDataURL();
  
  fgSeedsCanvas.getContext("2d").putImageData(fgSeedsImageData, 0, 0);
  bgSeedsCanvas.getContext("2d").putImageData(bgSeedsImageData, 0, 0);
  
  const fgHistogram = new Histogram(16);
  const bgHistogram = new Histogram(16);
  
  fgHistogram.train(originalImg.data, fgSeeds);
  bgHistogram.train(originalImg.data, bgSeeds);

  const segResult = new Uint8ClampedArray(imgCanvas.width * imgCanvas.height * 4); //background seeds array

  
  
  
  
  
  let amountOfNodes = (imgCanvas.width * imgCanvas.height) + 2;
  const graph = new ExcessFlowNetwork(amountOfNodes);
  const eFlowVertices = graph.getVertices();
  const S = eFlowVertices[amountOfNodes - 1];//new ExcessFlowVertex(amountOfNodes - 1, 0, 0);
  const T = eFlowVertices[amountOfNodes - 2];//new ExcessFlowVertex(amountOfNodes - 2, 0, 0);

  for (let i = 0; i < originalImg.data.length; i = i + 4) {
    let rIndex = i + 0;
    let gIndex = i + 1;
    let bIndex = i + 2;
    let alphaIndex = i + 3;
    
    let R = originalImg.data[rIndex];
    let G = originalImg.data[gIndex];
    let B = originalImg.data[bIndex];
    
    
    let tWeightForeground = 0;
    let tWeightBackground = 0;
    
    if(fgSeeds[i] === 255){
        tWeightForeground = 255;
        tWeightBackground = 0;
    }else if (bgSeeds[i] === 255){
        tWeightForeground = 0;
        tWeightBackground = 255;
    }else{
        tWeightForeground = -Math.log(bgHistogram.getLikelihood(R, G, B));
        tWeightBackground = -Math.log(fgHistogram.getLikelihood(R, G, B));
        //console.log("This is foreground probability " + fgHistogram.getLikelihood(R, G, B));
        //console.log("This is background probability " + bgHistogram.getLikelihood(R, G, B));
    }
    
    //graph.addEdge(new ExcessFlowEdge(S, new ExcessFlowVertex(Math.floor(i/4), 0, 0), tWeightForeground));
    //graph.addEdge(new ExcessFlowEdge(new ExcessFlowVertex(Math.floor(i/4), 0, 0), T, tWeightBackground));
    graph.addEdge(new ExcessFlowEdge(S, eFlowVertices[Math.floor(i/4)], tWeightForeground));
    graph.addEdge(new ExcessFlowEdge(eFlowVertices[Math.floor(i/4)], T, tWeightBackground));
    let row = Math.floor( (i/4) / imgCanvas.width);
    let col = ((i/4) % imgCanvas.height);
    if (row < imgCanvas.height - 1 && col < imgCanvas.width - 1){
        let rRightIndex = rIndex + 4; 
        let gRightIndex = gIndex + 4;
        let bRightIndex = bIndex + 4;
        let rBottomIndex = rIndex + imgCanvas.width*4; 
        let gBottomIndex = gIndex + imgCanvas.width*4;
        let bBottomIndex = bIndex + imgCanvas.width*4;
        let rRightDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rRightIndex]), 2);
        let gRightDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gRightIndex]), 2);
        let bRightDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bRightIndex]), 2);
        let rBottomDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rBottomIndex]), 2);
        let gBottomDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gBottomIndex]), 2);
        let bBottomDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bBottomIndex]), 2);
        
        let rightSum = rRightDiff + gRightDiff + bRightDiff;
        let bottomSum = rBottomDiff + gBottomDiff + bBottomDiff;
        
        //#weightRight = 1 / (1 + np.sum(np.power(image[i, j] - image[i, j+1], 2)))
        //#weightBottom = 1 / (1 + np.sum(np.power(image[i, j] - image[i+1, j], 2)))
        //#if i % 10 == 0:
        //weightRight = 50*exp(-1*np.sum(np.power(image[i, j] - image[i, j+1], 2)) /  (2 * pow(SIGMA, 2)))
        //weightBottom = 50*exp(-1*np.sum(np.power(image[i, j] - image[i + 1, j], 2)) /  (2 * pow(SIGMA, 2)))
        
        let weightRight = 50*Math.exp(-1*rightSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));
        let weightBottom = 50*Math.exp(-1*bottomSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));
        
        //graph.add_edge(str(i*cols + j), str(i*cols + j + 1), capacity=weightRight)
        //graph.add_edge(str(i*cols + j + 1), str(i*cols + j), capacity=weightRight)
        //graph.add_edge(str(i*cols + j), str((i+1)*cols + j), capacity=weightBottom)
        //graph.add_edge(str((i+1)*cols + j), str(i*cols + j), capacity=weightBottom)
        /*
        graph.addEdge(new ExcessFlowEdge(new ExcessFlowVertex(rIndex / 4, 0, 0), new ExcessFlowVertex(rRightIndex / 4, 0, 0), weightRight));
        graph.addEdge(new ExcessFlowEdge(new ExcessFlowVertex(rRightIndex / 4, 0, 0), new ExcessFlowVertex(rIndex / 4, 0, 0), weightRight));
        graph.addEdge(new ExcessFlowEdge(new ExcessFlowVertex(rIndex / 4, 0, 0), new ExcessFlowVertex(rBottomIndex / 4, 0, 0) , weightBottom));
        graph.addEdge(new ExcessFlowEdge(new ExcessFlowVertex(rBottomIndex / 4, 0, 0), new ExcessFlowVertex(rIndex / 4, 0, 0), weightBottom));
        */
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rIndex / 4, 0, 0], eFlowVertices[rRightIndex / 4], weightRight));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rRightIndex / 4], eFlowVertices[rIndex / 4], weightRight));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rIndex / 4], eFlowVertices[rBottomIndex / 4] , weightBottom));
        graph.addEdge(new ExcessFlowEdge(eFlowVertices[rBottomIndex / 4], eFlowVertices[rIndex / 4], weightBottom));
    }
    


    
    /*
    if(fgHistogram.getLikelihood(R, G, B) > bgHistogram.getLikelihood(R, G, B)){
        segResult[rIndex] = 255;
        segResult[gIndex] = 255;
        segResult[bIndex] = 255;
    }
    segResult[alphaIndex] = 255;
    */
    
  }
  
    //const fordFulkerson = new FordFulkerson(graph, S, T);
    const pushRelabel = new PushRelabel(graph, S, T);
    var tF0 = performance.now();
    pushRelabel.computeMaxFlow(false);
    var tF1 = performance.now();
    
    console.log("This is the max flow push relabel " + pushRelabel.getMaxFlow() + " took " + (tF1 - tF0) + " milliseconds.");
    
    pushRelabel.label();
    
    for (let i = 0; i < originalImg.data.length; i = i + 4) {
        if(pushRelabel.inCut(i/4)){
            segResult[i + 0] = originalImg.data[i + 0];
            segResult[i + 1] = originalImg.data[i + 1];
            segResult[i + 2] = originalImg.data[i + 2];
        }
        segResult[i + 3] = 255;
    }
  
  
  let resultImageData = new ImageData(
    segResult,
    imgCanvas.width,
    imgCanvas.height
  );
  
  resultCanvas.getContext("2d").putImageData(resultImageData, 0, 0);
  
  
  //onRecompute();
  
  /*
    fetch(CONSTANTS.SEGMENT_URL, {
        method: "POST",
        mode: 'cors', // no-cors, *cors, same-origin
        cache: 'no-cache', // *default, no-cache, reload, force-cache, only-if-cached
        credentials: 'same-origin', // include, *same-origin, omit
        headers: {
          'Content-Type': 'application/json'
          // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        redirect: 'follow', // manual, *follow, error
        referrerPolicy: 'no-referrer', // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
        body: JSON.stringify({
            normalImg: b64OriginalImage,
            fgSeeds: b64FgSeeds,
            bgSeeds: b64BgSeeds //"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAADElEQVQImWNgoBMAAABpAAFEI8ARAAAAAElFTkSuQmCC"//bgSeeds
        }) // body data type must match "Content-Type" header
    }).then((response) => {
        return response.json()
    }).then(json => {
        console.log(json.classificationResult)
        let img = new Image();
        let tmpResult = "data:image/png;base64," + json.classificationResult.substring(2).slice(0, -1);
        img.src = "data:image/png;base64," + json.classificationResult.substring(2).slice(0, -1);
        img.onload = () => {
        console.log("Image loaded")
          ctx.drawImage(img, 0, 0, imgCanvas.width, imgCanvas.height);
        }
        
    });
    */
};


/**
 *
 * @param {*} event
 */
const onImportImgChange = (event) => {
  const imgFile = event.target.files[0],
    imgReader = new ImgReader();

  imgReader.readImg(imgFile).then((img) => {
    ctx.drawImage(img, 0, 0);
    // Create copy of data for reseting the image
    originalImg = ctx.createImageData(imgCanvas.width, imgCanvas.height);
    originalImg.data.set(
      ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height).data
    );
    // Initialize fg and bg seeds array
    fgSeeds = new Uint8ClampedArray(imgCanvas.width * imgCanvas.height * 4); //foreground seeds array
    bgSeeds = new Uint8ClampedArray(imgCanvas.width * imgCanvas.height * 4); //background seeds array
    removeEventListeners();
    addEventListeners();
    initSettings();
  });
};

/*************
 * Main app
 **************/
window.addEventListener("load", (event) => {
  initApp();
});








