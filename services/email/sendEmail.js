const nodemailer = require("nodemailer");
const rootDir = require("../../util/path");
const path = require("path");
const ejs = require("ejs");
const config = require("./config");
const helpers = require("../../helpers");

module.exports = async (to, subject, render, data) => {
  let transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_SECURE,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: process.env.EMAIL_TLS,
    },
  });

  const body = await ejs.renderFile(
    path.join(rootDir, `views/email/${render}.ejs`),
    {
      logoUrl: config.logoUrl,
      siteUrl: config.url,
      frontEndUrl: config.frontEndUrl,
      formatDate: helpers.formatDate,
      ...data,
    }
  );

  try {
    // send mail with defined transport object
    let info = await transporter.sendMail({
      from: `"${config.name}" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: body,
    });

    console.log("Message sent: %s", info.messageId);
  } catch (err) {
    console.log(err);
  }
};
