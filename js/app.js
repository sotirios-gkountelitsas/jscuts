import { ImgReader } from "./ImgReader.js";
import { EColor } from "./Enums/EColors.js";
import { FlowEdge } from "./FlowEdge.js";
import { FlowNetwork } from "./FlowNetwork.js";
import { FordFulkerson } from "./BFS.js";
import { Histogram } from "./RegionModel.js";
import { Dinic } from "./Dinic.js";

// Config
const CONFIG = {
  DEBUG: true,
};

// Constants
const CONSTANTS = {
  RIGHT_CLICK: 2,
  SEGMENT_URL: "http://127.0.0.1:5000//api/classify-img",
  DEFAULT_BRUSH_SIZE: 2,
  MIN_BRUSH_SIZE: 1,
  MAX_BRUSH_SIZE: 30,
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
  ctx, // Variable containing the context of canvas
  dicomViewer, // HTMLElement for the dicom viewer
  brushSizeInput, // HTMLElement for the brush size slider
  brushSizeOutput, // HTMLElement showing the current brush size
  brushSize; // Current stroke width in pixels
  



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
  dicomViewer = document.getElementById("dicom-viewer");
  brushSizeInput = document.getElementById("brush-size");
  brushSizeOutput = document.getElementById("brush-size-value");

  ctx = imgCanvas.getContext("2d");
  activeSeedColor = EColor.NONE;
  drawFlag = false;
  brushSize = CONSTANTS.DEFAULT_BRUSH_SIZE;
  if(brushSizeInput){
    brushSizeInput.min = CONSTANTS.MIN_BRUSH_SIZE;
    brushSizeInput.max = CONSTANTS.MAX_BRUSH_SIZE;
    brushSizeInput.value = brushSize;
    brushSizeInput.addEventListener("input", onBrushSizeChange);
    onBrushSizeChange();
  }

  imgImportBtn.addEventListener("change", onImportImgChange);
  //imgImportBtn.addEventListener("change", onImportImgChangeDicom);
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
  draw(prevPos, currPos, brushSize, activeSeedColor);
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
    draw(prevPos, currPos, brushSize, activeSeedColor);
  }
};

/**
 * Callback for the brush size slider.
 * Updates the stroke width used by draw() and mirrors it in the readout.
 */
const onBrushSizeChange = () => {
  brushSize = Number(brushSizeInput.value) || CONSTANTS.DEFAULT_BRUSH_SIZE;
  if(brushSizeOutput){
    brushSizeOutput.textContent = brushSize + " px";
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

/**
 * Builds the graph from the current image and seeds, runs the max-flow
 * solver and paints the seed masks and the resulting cut.
 * Synchronous and long-running: call it from onSegmentImg, not directly.
 */
const runSegmentation = () => {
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
  
  /*
  for i in range(rows):
    for j in range(cols):
        # Set t links
        tWeightForeground = 0
        tWeightBackground = 0
        B = image[i,j,0]
        G = image[i,j,1]
        R = image[i,j,2]
        
        if fgSeed[i, j] == 255:
            tWeightForeground = 255
            tWeightBackground = 0
        elif bgSeed[i, j] == 255:
            tWeightForeground = 0
            tWeightBackground = 255
        else:
            tWeightForeground = -np.log(bgHistogram.getProbability(R, G, B)) 
            tWeightBackground = -np.log(fgHistogram.getProbability(R, G, B))
            #print("This is foreground probability " + str(fgHistogram.getProbability(R, G, B)))
            #print("This is background probability " + str(bgHistogram.getProbability(R, G, B)))
            
        if tWeightForeground > tWeightBackground:
            segmented_image_terminal[i, j, 0] = 255
            segmented_image_terminal[i, j, 1] = 255
            segmented_image_terminal[i, j, 2] = 255
            
        g.add_tedge(nodes[i*cols + j], tWeightForeground, tWeightBackground)
        #print("This is weight foreground " + str(tWeightForeground))
        G_BK.add_edge("s", str(i*cols + j), capacity=tWeightForeground)
        G_BK.add_edge(str(i*cols + j), "t", capacity=tWeightBackground)
            
        # Set n links
        if i < rows - 1 and j < cols - 1:
            #weightRight = 1 / (1 + np.sum(np.power(image[i, j] - image[i, j+1], 2)))
            #weightBottom = 1 / (1 + np.sum(np.power(image[i, j] - image[i+1, j], 2)))
            #if i % 10 == 0:
            weightRight = 50*exp(-1*np.sum(np.power(image[i, j] - image[i, j+1], 2)) /  (2 * pow(CONSTANTS.SIGMA, 2)))
            weightBottom = 50*exp(-1*np.sum(np.power(image[i, j] - image[i + 1, j], 2)) /  (2 * pow(CONSTATS.SIGMA, 2)))
            
            #weightRight = 100 * exp(- np.sum(np.power(image[i, j] - image[i, j+1], 2))/ (2 * pow(SIGMA, 2)))
            #weightBottom = 100 * exp(- np.sum(np.power(image[i, j] - image[i + 1, j], 2))/ (2 * pow(SIGMA, 2)))
            

            
            g.add_edge(nodes[i*cols + j], nodes[i*cols + (j + 1)], weightRight, weightRight)
            g.add_edge(nodes[i*cols + j], nodes[(i+1)*cols + j], weightBottom, weightBottom)
            
            G_BK.add_edge(str(i*cols + j), str(i*cols + j + 1), capacity=weightRight)
            G_BK.add_edge(str(i*cols + j + 1), str(i*cols + j), capacity=weightRight)
            G_BK.add_edge(str(i*cols + j), str((i+1)*cols + j), capacity=weightBottom)
            G_BK.add_edge(str((i+1)*cols + j), str(i*cols + j), capacity=weightBottom)
  
  
  */
  
  
  
  
  
  
  let amountOfNodes = (imgCanvas.width * imgCanvas.height) + 2;
  const S = amountOfNodes - 1;
  const T = amountOfNodes - 2;
  const graph = new FlowNetwork(amountOfNodes);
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
    
    graph.addEdge(new FlowEdge(S, Math.floor(i/4), tWeightForeground));
    graph.addEdge(new FlowEdge(Math.floor(i/4), T, tWeightBackground));
    let row = Math.floor( (i/4) / imgCanvas.width);
    let col = ((i/4) % imgCanvas.width);
    const p = i / 4;

    // Right n-link: exists for every pixel that is not in the last column.
    if (col < imgCanvas.width - 1){
        let rRightIndex = rIndex + 4;
        let gRightIndex = gIndex + 4;
        let bRightIndex = bIndex + 4;

        let rRightDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rRightIndex]), 2);
        let gRightDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gRightIndex]), 2);
        let bRightDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bRightIndex]), 2);

        let rightSum = rRightDiff + gRightDiff + bRightDiff;
        let weightRight = 50*Math.exp(-1*rightSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));

        graph.addEdge(new FlowEdge(p, rRightIndex / 4, weightRight));
        graph.addEdge(new FlowEdge(rRightIndex / 4, p, weightRight));
    }

    // Bottom n-link: exists for every pixel that is not in the last row.
    if (row < imgCanvas.height - 1){
        let rBottomIndex = rIndex + imgCanvas.width*4;
        let gBottomIndex = gIndex + imgCanvas.width*4;
        let bBottomIndex = bIndex + imgCanvas.width*4;

        let rBottomDiff = Math.pow((originalImg.data[rIndex] - originalImg.data[rBottomIndex]), 2);
        let gBottomDiff = Math.pow((originalImg.data[gIndex] - originalImg.data[gBottomIndex]), 2);
        let bBottomDiff = Math.pow((originalImg.data[bIndex] - originalImg.data[bBottomIndex]), 2);

        let bottomSum = rBottomDiff + gBottomDiff + bBottomDiff;
        let weightBottom = 50*Math.exp(-1*bottomSum /  (2 * Math.pow(CONSTANTS.SIGMA, 2)));

        graph.addEdge(new FlowEdge(p, rBottomIndex / 4, weightBottom));
        graph.addEdge(new FlowEdge(rBottomIndex / 4, p, weightBottom));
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
    const dinic = new Dinic(graph, S, T);
    var tF0 = performance.now();
    dinic.computeMaxFlow();
    var tF1 = performance.now();
    
    console.log("This is the max flow dinic " + dinic.getMaxFlow() + " took " + (tF1 - tF0) + " milliseconds.");
    //fordFulkerson.getCut();
    
    for (let i = 0; i < originalImg.data.length; i = i + 4) {
        if(dinic.inCut(i/4)){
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
 * Callback for the segment image button.
 * Disables the button and shows a busy label, then yields twice so the
 * browser actually paints that state before runSegmentation() blocks the
 * main thread. The page is still frozen during the solve -- moving the
 * computation to a Web Worker is the real fix.
 * @param {object} event
 */
const onSegmentImg = (event) => {
  if(!originalImg){
    return;
  }

  const previousLabel = segmentImgBtn.textContent;
  segmentImgBtn.disabled = true;
  segmentImgBtn.textContent = "Computing\u2026";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      try {
        runSegmentation();
      } finally {
        segmentImgBtn.disabled = false;
        segmentImgBtn.textContent = previousLabel;
      }
    });
  });
};


/**
 *
 * @param {*} event
 */
const onImportImgChange = (event) => {
  const imgFile = event.target.files[0],
    imgReader = new ImgReader();

  imgReader.readImg(imgFile).then((img) => {
    // Init canvas width and height
    imgCanvas.width = img.width;
    if(imgCanvas.width > 300){
        imgCanvas.width = 300;
    }
    imgCanvas.height = Math.min(imgCanvas.width * (img.height / img.width));
    
    fgSeedsCanvas.width = imgCanvas.width;
    fgSeedsCanvas.height = imgCanvas.height;
    bgSeedsCanvas.width = imgCanvas.width;
    bgSeedsCanvas.height = imgCanvas.height;
    resultCanvas.width = imgCanvas.width;
    resultCanvas.height = imgCanvas.height;
    
    ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, imgCanvas.width, imgCanvas.height);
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

const onImportImgChangeDicom = (event) => {
    const file = event.target.files[0];
    const imageId = cornerstoneWADOImageLoader.wadouri.fileManager.add(file);
    cornerstone.enable(dicomViewer);
    
    cornerstone.loadImage(imageId).then(image => {
        console.log(image)
        console.log(cornerstone);
        let tmpImgData = new Uint8ClampedArray(imgCanvas.width * imgCanvas.height * 4).fill(255); 
        let tmpLut = cornerstone.generateLut(image, 400, 45, false);
        console.log("Window center " + image.data.string('x00281050'));
        console.log("Window width " + image.data.string('x00281051'));
        cornerstone.displayImage(dicomViewer, image);
        /*
        const dicomCanvas = dicomViewer.querySelector("canvas");
        console.log("This is the dicomCanvas " + dicomCanvas + " and this is the width " + dicomCanvas.width + " height" + dicomCanvas.height);
        
        const originalWidth = image.width;
        const originalHeight = image.height;
    
        const dicomPixelData = image.getPixelData();
        const dicomImg = new Uint8ClampedArray(image.width * image.height * 4); // Dicom clamped array
        let index = 0;
        for(let i = 0; i < dicomPixelData.length; i++){
            index = i*4;
            dicomImg[index + 0] = dicomPixelData[i]; // R value
            dicomImg[index + 1] = dicomPixelData[i]; // G value
            dicomImg[index + 2] = dicomPixelData[i]; // B value
            dicomImg[index + 3] = 255;
        }
        const dicomImageData = new ImageData(
            dicomImg,
            originalWidth,
            originalHeight
        );
        
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = originalWidth;
        tmpCanvas.height = originalHeight;
        tmpCanvas.getContext('2d').putImageData(dicomImageData, 0, 0);
        ctx.drawImage(tmpCanvas, 0, 0, originalWidth, originalHeight, 0, 0, 250, 250);
        */
        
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
    })
    
    //console.log(image.width + " " + image.height + " and pixel data " + image.getPixelData().length);
}

/*************
 * Main app
 **************/
window.addEventListener("load", (event) => {
    /*
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    cornerstoneWADOImageLoader.configure({
        beforeSend: function(xhr) {
            // Add custom headers here (e.g. auth tokens)
            //xhr.setRequestHeader('x-auth-token', 'my auth token');
        },
        useWebWorkers: false,
    });
    */
  initApp();
});