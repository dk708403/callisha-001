"""
Callisha — Calendar Service
Integrates with Google Calendar API to check availability and book appointments.
"""

import os
import datetime
from typing import Optional
from google.oauth2 import service_account
from googleapiclient.discovery import build
from config.settings import get_settings
from utils.logging import get_logger

logger = get_logger("calendar")

SCOPES = ['https://www.googleapis.com/auth/calendar']
SERVICE_ACCOUNT_FILE = os.path.join(os.path.dirname(__file__), '..', 'config', 'calendar_service_account.json')


class CalendarManager:
    def __init__(self):
        self.settings = get_settings()
        self.calendar_id = "primary" # Would map to specific clinic ID in multi-tenant
        self.service = None
        
        if os.path.exists(SERVICE_ACCOUNT_FILE):
            try:
                creds = service_account.Credentials.from_service_account_file(
                    SERVICE_ACCOUNT_FILE, scopes=SCOPES
                )
                self.service = build('calendar', 'v3', credentials=creds)
                logger.info("google_calendar_initialized")
            except Exception as e:
                logger.error("google_calendar_init_failed", error=str(e))
        else:
            logger.warning("google_calendar_credentials_missing", file=SERVICE_ACCOUNT_FILE)

    def check_availability(self, date_str: str, time_str: str, duration_minutes: int = 30) -> bool:
        """
        Check if a specific time slot is available on the calendar.
        date_str: YYYY-MM-DD
        time_str: HH:MM
        """
        if not self.service:
            # MVP fallback if no credentials: just return True
            logger.debug("mocking_calendar_availability_true")
            return True

        try:
            start_dt = datetime.datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
            end_dt = start_dt + datetime.timedelta(minutes=duration_minutes)

            events_result = self.service.events().list(
                calendarId=self.calendar_id,
                timeMin=start_dt.isoformat() + 'Z',
                timeMax=end_dt.isoformat() + 'Z',
                singleEvents=True,
                orderBy='startTime'
            ).execute()
            
            events = events_result.get('items', [])
            return len(events) == 0  # True if no events exist in this window
            
        except Exception as e:
            logger.error("calendar_check_failed", error=str(e))
            return False

    def book_appointment(self, name: str, phone: str, date_str: str, time_str: str, service: str, duration_minutes: int = 30) -> Optional[str]:
        """
        Create a new calendar event for the appointment.
        Returns the event ID if successful.
        """
        if not self.service:
            logger.debug("mocking_calendar_booking", name=name)
            return "mock-event-id-1234"

        try:
            start_dt = datetime.datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
            end_dt = start_dt + datetime.timedelta(minutes=duration_minutes)

            event = {
                'summary': f"Appointment: {name} - {service}",
                'description': f"Phone: {phone}\nService: {service}\nBooked via Callisha AI.",
                'start': {
                    'dateTime': start_dt.isoformat(),
                    'timeZone': 'UTC',
                },
                'end': {
                    'dateTime': end_dt.isoformat(),
                    'timeZone': 'UTC',
                },
            }

            created_event = self.service.events().insert(
                calendarId=self.calendar_id, 
                body=event
            ).execute()
            
            logger.info("appointment_booked", event_id=created_event.get('id'))
            return created_event.get('id')
            
        except Exception as e:
            logger.error("calendar_booking_failed", error=str(e))
            return None

calendar_manager = CalendarManager()
