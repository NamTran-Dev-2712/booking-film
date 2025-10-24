import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER, // email của bạn
        pass: process.env.EMAIL_PASS, // mật khẩu hoặc app password
      },
    });
  }

  async sendResetPasswordEmail(to: string, token: string) {
    const resetUrl = `${process.env.CLIENT_URL}/auth/reset-password?token=${token}`;

    const mailOptions = {
      from: `"Eagle Booking Film" <${process.env.EMAIL_USER}>`,
      to,
      subject: '🔑 Yêu cầu đặt lại mật khẩu - Eagle Booking Film',
      html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px; padding: 20px;">
        <h2 style="color: #e50914; text-align: center;">Eagle Booking Film</h2>
        <p>Xin chào,</p>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
        <p>Nhấn vào nút bên dưới để tiến hành đặt lại mật khẩu:</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${resetUrl}" 
             style="background-color: #e50914; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Đặt lại mật khẩu
          </a>
        </div>
        <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
        <p style="font-size: 12px; color: #999;">Liên kết này sẽ hết hạn sau 5 phút vì lý do bảo mật.</p>
        <hr>
        <p style="font-size: 12px; color: #999; text-align: center;">
          &copy; ${new Date().getFullYear()} Eagle Booking Film. Mọi quyền được bảo lưu.
        </p>
      </div>
    `,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
