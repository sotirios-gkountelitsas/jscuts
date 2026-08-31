export class ImgReader {
  constructor() {
    this.imgId = "";
    this.reader = new FileReader();
  }
  /**
   * Reads the pixel information of an image
   * @param {file} file. File object containing the img who is going to be read.
   * @returns {[]} Array containing the pixel information of a specific img.
   **/
  readImg(file) {
    return new Promise((resolve, reject) => {
      if (file) {
        this.reader.readAsDataURL(file);
      } else {
        reject("File object is not valid");
      }

      this.imgId = file.name;

      this.reader.onload = (event) => {
        let dataUri = event.target.result,
          img = new Image();

        img.src = dataUri;

        img.onload = () => {
          resolve(img);
        };

        img.onerror = (event) => {
          console.error(
            "There was a problem reading the image! Code " +
              event.target.error.code
          );
          reject("There was a problem reading the image");
        };
      };

      this.reader.onerror = (event) => {
        console.error(
          "There was a problem with the reader ! Code " +
            event.target.error.code
        );
        reject("There was a problem with the reader");
      };
    });
  }
}
