import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) => {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'FarmLink <noreply@farmlink.com>',
      to,
      subject,
      html,
    })

    if (error) {
      console.error('Resend error:', error)
      throw new Error('Failed to send email')
    }

    return data
  } catch (error) {
    console.error('Email send error:', error)
    throw new Error('Failed to send email')
  }
}

export const sendOrderConfirmationEmail = async (
  email: string,
  orderNumber: string,
  totalAmount: number
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>Order Confirmation</h1>
      <p>Thank you for your order!</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Total Amount:</strong> KES ${totalAmount.toFixed(2)}</p>
      <p>We'll notify you once your order is processed.</p>
    </div>
  `
  return sendEmail({
    to: email,
    subject: `Order Confirmation - ${orderNumber}`,
    html,
  })
}

export const sendPaymentConfirmationEmail = async (
  email: string,
  orderNumber: string,
  amount: number
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>Payment Confirmed</h1>
      <p>Your payment has been successfully processed.</p>
      <p><strong>Order Number:</strong> ${orderNumber}</p>
      <p><strong>Amount Paid:</strong> KES ${amount.toFixed(2)}</p>
      <p>Thank you for your purchase!</p>
    </div>
  `
  return sendEmail({
    to: email,
    subject: `Payment Confirmed - ${orderNumber}`,
    html,
  })
}

