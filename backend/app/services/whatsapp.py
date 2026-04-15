from twilio.rest import Client
from app.config import settings

client = Client(
    settings.TWILIO_ACCOUNT_SID,
    settings.TWILIO_AUTH_TOKEN
)

def send_whatsapp(to_number: str, message: str):
    """
    Sends a WhatsApp message to customer.
    to_number should be like: +919876543210
    """
    try:
        msg = client.messages.create(
            from_=settings.TWILIO_WHATSAPP_NUMBER,
            to=f"whatsapp:{to_number}",
            body=message
        )
        return {"status": "sent", "sid": msg.sid}
    except Exception as e:
        print(f"WhatsApp send error: {e}")
        return {"status": "failed", "error": str(e)}


def send_order_received(to_number: str):
    message = (
        "మీ ఆర్డర్ మాకు అందింది! మేము దాన్ని సిద్ధం చేస్తాము.\n\n"
        "Your order has been received! We are preparing it."
    )
    return send_whatsapp(to_number, message)


def send_bill(to_number: str, bill_text: str):
    message = (
        f"మీ బిల్లు వివరాలు / Your Bill:\n\n"
        f"{bill_text}"
    )
    return send_whatsapp(to_number, message)


def send_order_ready(to_number: str, order_id: int):
    message = (
        f"మీ ఆర్డర్ #{order_id} సిద్ధంగా ఉంది!\n"
        f"దయచేసి దుకాణానికి వచ్చి తీసుకెళ్ళండి.\n\n"
        f"Your order #{order_id} is ready!\n"
        f"Please come to the shop to collect."
    )
    return send_whatsapp(to_number, message)


def send_order_collected(to_number: str, order_id: int):
    message = (
        f"ఆర్డర్ #{order_id} స్వీకరించబడింది.\n"
        f"ధన్యవాదాలు! మళ్ళీ ఆర్డర్ చేయడానికి మాకు మెసేజ్ చేయండి.\n\n"
        f"Order #{order_id} collected. Thank you!\n"
        f"Message us anytime to place your next order."
    )
    return send_whatsapp(to_number, message)


def send_registration_guide(to_number: str, name: str):
    message = (
        f"నమస్కారం {name} గారు! KiranaFlow కి స్వాగతం.\n\n"
        f"ఆర్డర్ చేయడం చాలా సులభం:\n"
        f"మీకు కావలసిన వస్తువులు తెలుగులో లేదా ఇంగ్లీష్ లో పంపండి.\n"
        f"ఉదాహరణ: 2kg బియ్యం, 1L నూనె, 3 సోప్\n\n"
        f"Hello {name}! Welcome to KiranaFlow.\n\n"
        f"Ordering is simple:\n"
        f"Send your items in Telugu or English.\n"
        f"Example: 2kg rice, 1L oil, 3 soap"
    )
    return send_whatsapp(to_number, message)