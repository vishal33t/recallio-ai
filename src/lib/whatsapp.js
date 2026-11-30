import axios from "axios";

export async function sendReminderWhatsApp({
  to,
  title,
  remindAt,
  memoryTitle,
}) {
  if (!to) {
    throw new Error(
      "Recipient WhatsApp number is required."
    );
  }

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId =
    process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token) {
    throw new Error(
      "WHATSAPP_TOKEN is not configured."
    );
  }

  if (!phoneNumberId) {
    throw new Error(
      "WHATSAPP_PHONE_NUMBER_ID is not configured."
    );
  }

  const cleanPhone = to.replace(/\D/g, "");

  const formattedDate = new Date(
    remindAt
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  // Graph API version is configurable because Meta retires old versions.
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v23.0";
  const templateName =
    process.env.WHATSAPP_TEMPLATE_NAME || "memoryvault_reminder";

  const url =
    `https://graph.facebook.com/${apiVersion}/` +
    `${phoneNumberId}/messages`;

  const payload = {
    messaging_product: "whatsapp",

    to: cleanPhone,

    type: "template",

    template: {
      name: templateName,

      language: {
        code: "en_US",
      },

      components: [
        {
          type: "body",

          parameters: [
            {
              type: "text",
              text: title || "Recallio reminder",
            },
            {
              type: "text",
              text: memoryTitle || "Saved Memory",
            },
            {
              type: "text",
              text: `${formattedDate} IST`,
            },
          ],
        },
      ],
    },
  };

  // Never log full phone numbers.
  console.log(`Sending WhatsApp reminder to ***${cleanPhone.slice(-4)}`);

  try {
    const response = await axios.post(
      url,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = response.data;

    console.log(
      "WhatsApp message sent successfully:",
      data.messages?.[0]?.id
    );

    return {
      sid: data.messages?.[0]?.id,
      status: "accepted",
    };
  } catch (error) {
    const metaError =
      error.response?.data?.error?.message ||
      error.message;

    console.error(
      "Meta WhatsApp API request failed:",
      metaError
    );

    throw new Error(metaError);
  }
}