const { randomUUID } = require("crypto");
const { validationResult } = require("express-validator");

const multer = require("multer");
const config = require("./config");
const MulterSharpResizer = require("./multerSharpResizer");

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (
    file.mimetype === "image/png" ||
    file.mimetype === "image/jpg" ||
    file.mimetype === "image/jpeg"
  ) {
    return cb(null, true);
  } else cb("Invalid Image format", false);
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
  limits: {
    fileSize: config.maxSize,
  },
});

// nameAndMaxCountArr = [{ name: "fileInputName", maxCount: 1 }]

exports.imageUploader = (nameAndMaxCountArr) => (req, res, next) => {
  upload.fields(nameAndMaxCountArr)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // A Multer error occurred when uploading.
      console.log(err);
      const error = new Error(err);
      error.statusCode = 422;
      next(error);
    } else if (err) {
      // An unknown error occurred when uploading.
      console.log(err);
      const error = new Error(err);
      error.statusCode = 422;
      next(error);
    }
    next();
  });
};

exports.imageResizer = (
  folderArr,
  imageNameArr,
  sizesArr,
  compress,
  qualityRate
) => {
  return async (req, res, next) => {
    try {
      // check for input errors first
      const errors = validationResult(req);
      if (!errors.isEmpty()) return next();

      //   Proceed
      const filename = {};

      imageNameArr.forEach((imageName, i) => {
        filename[imageName] = `${folderArr[i]}-${randomUUID()}`;
      });

      const sizes = config.sizes.filter((obj) => {
        if (!sizesArr) return true;
        if (sizesArr.includes(obj.path)) return true;
      });

      const uploadPath = [];

      folderArr.forEach((folder) => {
        //   const uploadPath = `public/share/images/${folder}`;
        uploadPath.push(`${config.uploadFolder}/${folder}`);
      });

      const fileUrl = `${req.protocol}://${req.get("host")}/${
        config.uploadTo
      }/${folderArr[0]}`;

      const sharpOptions = {
        fit: config.imageFit,
        background: config.backgroundColor,
      };

      const resizeObject = new MulterSharpResizer(
        req,
        filename,
        sizes,
        uploadPath,
        fileUrl,
        sharpOptions,
        compress,
        qualityRate
      );

      await resizeObject.resize();
      const getDataUploaded = resizeObject.getData();

      imageNameArr.forEach((imageName) => {
        req.body[imageName] = getDataUploaded[imageName];
        // console.log(req.body[imageName]);
      });
    } catch (err) {
      console.log(err);
      const error = new Error(err);
      error.statusCode = 422;
      next(error);
    }
    next();
  };
};
