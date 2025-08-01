import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import resend from "@/lib/resend"

export async function POST(request: Request) {
  try {
    const { reportId } = await request.json()
    
    // Get the updated report
    const { data: report } = await supabase
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .single()

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    // Get user email
    const { data: user } = await supabase
      .from('users')
      .select('email')
      .eq('id', report.user_id)
      .single()

    if (!user?.email) {
      return NextResponse.json({ error: 'User email not found' }, { status: 404 })
    }

    // Send email notification
    await resend.emails.send({
      from: "noreply@fixithub.konza.go.ke",
      to: user.email,
      subject: `Update: Your ${report.category} Report Status Changed`,
      html: `
        <h1>Your Report Status Update</h1>
        <p>Dear Fixithub User,</p>
        <p>Your report titled "${report.description}" has been updated to status: <strong>${report.status}</strong></p>
        <p>Location: ${report.latitude}, ${report.longitude}</p>
        <p>Thank you for your patience.</p>
        <p>Best regards,<br/>Konza City Administration</p>
      `
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error sending notification:', error)
    return NextResponse.json({ error: 'Failed to send notification' }, { status: 500 })
  }
}
