import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_ANON_KEY!
const resendApiKey = process.env.RESEND_API_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)
const resend = new Resend(resendApiKey)

export default async function handler(event: any, context: any) {
  const { old: oldReport, new: newReport } = event.data;

  // Only send email if status changed
  if (oldReport.status === newReport.status) return;

  const email = new Resend(process.env.RESEND_API_KEY);

  // Generate appropriate email content based on status change
  let subject, message;

  switch (newReport.status) {
    case 'In Progress':
      subject = `Report Status: ${newReport.category} - Action Taken`;
      message = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; margin-bottom: 20px;">Konza City Fixithub Update</h1>
          <p>Dear Resident,</p>
          <p>Your report has been assigned to our team:</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <strong>Category:</strong> ${newReport.category}<br>
            <strong>Description:</strong> ${newReport.description}<br>
            <strong>Priority:</strong> ${newReport.priority}<br>
            <strong>Status:</strong> <span style="color: #3b82f6;">In Progress</span><br>
            <strong>Assigned To:</strong> ${newReport.assigned_to || 'City Maintenance Team'}<br>
            ${newReport.notes ? `<strong>Notes:</strong> ${newReport.notes}<br>` : ''}
          </div>
          <p>We are actively working on resolving your issue. You will receive updates as the status changes.</p>
          <p>Thank you for helping improve Konza City.</p>
          <p style="color: #6b7280; margin-top: 30px;">Best regards,<br>Konza City Fixithub Team</p>
        </div>
      `;
      break;

    case 'Resolved':
      subject = `Report Resolved: ${newReport.category}`;
      message = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #16a34a; margin-bottom: 20px;">Konza City Fixithub Update</h1>
          <p>Dear Resident,</p>
          <p>We are pleased to inform you that your report has been successfully resolved:</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <strong>Category:</strong> ${newReport.category}<br>
            <strong>Description:</strong> ${newReport.description}<br>
            <strong>Priority:</strong> ${newReport.priority}<br>
            <strong>Status:</strong> <span style="color: #16a34a;">Resolved</span><br>
            <strong>Resolution Time:</strong> ${Math.round((new Date(newReport.resolution_time).getTime() - new Date(newReport.created_at).getTime()) / (1000 * 60 * 60))} hours<br>
            ${newReport.notes ? `<strong>Notes:</strong> ${newReport.notes}<br>` : ''}
          </div>
          <p>We appreciate your patience and cooperation. Please let us know if you need any further assistance.</p>
          <p style="color: #6b7280; margin-top: 30px;">Best regards,<br>Konza City Fixithub Team</p>
        </div>
      `;
      break;

    case 'Rejected':
      subject = `Report Status: ${newReport.category} - Rejected`;
      message = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #ef4444; margin-bottom: 20px;">Konza City Fixithub Update</h1>
          <p>Dear Resident,</p>
          <p>Unfortunately, your report has been rejected:</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <strong>Category:</strong> ${newReport.category}<br>
            <strong>Description:</strong> ${newReport.description}<br>
            <strong>Status:</strong> <span style="color: #ef4444;">Rejected</span><br>
            ${newReport.notes ? `<strong>Reason:</strong> ${newReport.notes}<br>` : ''}
          </div>
          <p>If you believe this was an error or would like to provide additional information, please submit a new report.</p>
          <p style="color: #6b7280; margin-top: 30px;">Best regards,<br>Konza City Fixithub Team</p>
        </div>
      `;
      break;

    default:
      subject = `Report Status Update: ${newReport.category}`;
      message = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2563eb; margin-bottom: 20px;">Konza City Fixithub Update</h1>
          <p>Dear Resident,</p>
          <p>Your report status has been updated:</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <strong>Category:</strong> ${newReport.category}<br>
            <strong>Description:</strong> ${newReport.description}<br>
            <strong>Status:</strong> ${newReport.status}<br>
            ${newReport.notes ? `<strong>Notes:</strong> ${newReport.notes}<br>` : ''}
          </div>
          <p>Thank you for helping improve Konza City.</p>
          <p style="color: #6b7280; margin-top: 30px;">Best regards,<br>Konza City Fixithub Team</p>
        </div>
      `;
      break;
  }

  try {
    await email.emails.send({
      from: 'Konza City Fixithub <noreply@konza.city>',
      to: newReport.reporter_email,
      subject,
      html: message
    });
  } catch (error) {
    console.error('Failed to send email:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send email notification' })
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Email sent successfully' })
  };
}
