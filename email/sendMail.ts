import nodemailer from "nodemailer";
import templates from "./email";

export async function sendMail({ from, to, subject, category, data }: {
  from: string;
  to: string;
  subject: string;
  category: string;
  data: Record<string, any>;
}) {
  const mailData = {
    from,
    to,
    subject,
    text: subject,
    html: (templates as Record<string, (data: any) => string>)[category](data),
    category,
  };

  const transport = nodemailer.createTransport({
    host: "live.smtp.mailtrap.io",
    port: 587,
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASS,
    },
  });

  return new Promise((resolve, reject) => {
    transport.sendMail(mailData, (error, info) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(info);
    });
  });
}
