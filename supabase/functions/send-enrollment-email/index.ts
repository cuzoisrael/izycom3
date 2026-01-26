import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface EnrollmentEmailRequest {
  type: "enrollment" | "completion";
  courseId: string;
  courseName: string;
  userEmail: string;
  userName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, courseId, courseName, userEmail, userName }: EnrollmentEmailRequest = 
      await req.json();

    console.log(`Sending ${type} email for course: ${courseName} to: ${userEmail}`);

    // Validate required fields
    if (!type || !courseId || !courseName || !userEmail) {
      throw new Error("Missing required fields");
    }

    let subject: string;
    let htmlContent: string;

    if (type === "enrollment") {
      subject = `Welcome to ${courseName} - IZYCOM`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <div style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%); padding: 40px 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">IZYCOM</h1>
                <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">Consults Ltd</p>
              </div>
              
              <!-- Content -->
              <div style="padding: 40px 30px;">
                <h2 style="color: #1e3a5f; margin: 0 0 20px; font-size: 24px;">Welcome aboard, ${userName || "Learner"}! 🎉</h2>
                
                <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                  You've successfully enrolled in:
                </p>
                
                <div style="background-color: #f8fafc; border-left: 4px solid #c9a227; padding: 20px; border-radius: 0 8px 8px 0; margin: 0 0 24px;">
                  <h3 style="color: #1e3a5f; margin: 0; font-size: 18px; font-weight: 600;">${courseName}</h3>
                </div>
                
                <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 24px;">
                  You now have full access to all course materials. Start learning at your own pace and track your progress as you go.
                </p>
                
                <div style="text-align: center; margin: 32px 0;">
                  <a href="https://portal.izycom.org/dashboard" 
                     style="display: inline-block; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1e3a5f; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                    Start Learning Now
                  </a>
                </div>
                
                <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 24px 0 0;">
                  If you have any questions, feel free to reach out to our support team at 
                  <a href="mailto:info@izycom.org" style="color: #c9a227;">info@izycom.org</a>
                </p>
              </div>
              
              <!-- Footer -->
              <div style="background-color: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="color: #718096; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} IZYCOM Consults Ltd. All rights reserved.
                </p>
                <p style="color: #718096; font-size: 12px; margin: 8px 0 0;">
                  Setting Standards. Delivering Excellence.
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;
    } else {
      // Completion email
      subject = `Congratulations! You've completed ${courseName} - IZYCOM`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <div style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%); padding: 40px 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">IZYCOM</h1>
                <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">Consults Ltd</p>
              </div>
              
              <!-- Content -->
              <div style="padding: 40px 30px;">
                <div style="text-align: center; margin-bottom: 24px;">
                  <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
                    <span style="font-size: 40px;">🏆</span>
                  </div>
                  <h2 style="color: #1e3a5f; margin: 0; font-size: 28px;">Congratulations!</h2>
                </div>
                
                <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px; text-align: center;">
                  Amazing work, ${userName || "Learner"}! You've successfully completed:
                </p>
                
                <div style="background: linear-gradient(135deg, #f8fafc 0%, #edf2f7 100%); border: 2px solid #c9a227; padding: 24px; border-radius: 12px; margin: 0 0 24px; text-align: center;">
                  <h3 style="color: #1e3a5f; margin: 0; font-size: 20px; font-weight: 700;">${courseName}</h3>
                  <p style="color: #718096; margin: 8px 0 0; font-size: 14px;">Certificate of Completion</p>
                </div>
                
                <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 24px; text-align: center;">
                  Your certificate is now available for download from your dashboard. Share your achievement and showcase your new skills!
                </p>
                
                <div style="text-align: center; margin: 32px 0;">
                  <a href="https://portal.izycom.org/dashboard" 
                     style="display: inline-block; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1e3a5f; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
                    Download Certificate
                  </a>
                </div>
                
                <div style="background-color: #f0fdf4; border-radius: 8px; padding: 16px; margin: 24px 0;">
                  <p style="color: #166534; font-size: 14px; margin: 0; text-align: center;">
                    💡 <strong>Tip:</strong> Continue your learning journey by exploring more courses in our catalog!
                  </p>
                </div>
              </div>
              
              <!-- Footer -->
              <div style="background-color: #f8fafc; padding: 24px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="color: #718096; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} IZYCOM Consults Ltd. All rights reserved.
                </p>
                <p style="color: #718096; font-size: 12px; margin: 8px 0 0;">
                  Setting Standards. Delivering Excellence.
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "IZYCOM <onboarding@resend.dev>",
        to: [userEmail],
        subject: subject,
        html: htmlContent,
      }),
    });

    const emailData = await emailResponse.json();

    if (!emailResponse.ok) {
      throw new Error(emailData.message || "Failed to send email");
    }

    console.log("Email sent successfully:", emailData);

    return new Response(JSON.stringify({ success: true, data: emailData }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error sending enrollment email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
