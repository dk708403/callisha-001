"""
Callisha — Centralized Metrics Collector
==========================================

Tracks latency, cost, and operational health metrics for the realtime pipeline.

Metrics tracked:
- WebSocket latency (Twilio stream health)
- STT latency (Deepgram response timing)
- LLM latency (GPT response timing)
- TTS latency (ElevenLabs generation timing)
- Pipeline latency (end-to-end: speech → first audio)
- Interruption frequency
- Dropped calls / reconnect events
- Cost tracking (GPT tokens, ElevenLabs chars, Twilio minutes)
"""

import time
from typing import Optional
from collections import defaultdict
from dataclasses import dataclass, field

from utils.logging import get_logger

logger = get_logger("metrics")


@dataclass
class CallMetrics:
    """Metrics for a single call session."""
    call_sid: str
    started_at: float = field(default_factory=time.time)

    # Latency samples (in milliseconds)
    stt_latencies: list[float] = field(default_factory=list)
    llm_latencies: list[float] = field(default_factory=list)
    tts_latencies: list[float] = field(default_factory=list)
    pipeline_latencies: list[float] = field(default_factory=list)

    # Counts
    interruption_count: int = 0
    reconnect_count: int = 0
    stt_errors: int = 0
    tts_errors: int = 0
    llm_errors: int = 0

    # Cost tracking
    gpt_prompt_tokens: int = 0
    gpt_completion_tokens: int = 0
    tts_characters: int = 0
    stt_audio_seconds: float = 0.0
    twilio_minutes: float = 0.0

    def avg_pipeline_latency(self) -> Optional[float]:
        return sum(self.pipeline_latencies) / len(self.pipeline_latencies) if self.pipeline_latencies else None

    def avg_llm_latency(self) -> Optional[float]:
        return sum(self.llm_latencies) / len(self.llm_latencies) if self.llm_latencies else None

    def avg_tts_latency(self) -> Optional[float]:
        return sum(self.tts_latencies) / len(self.tts_latencies) if self.tts_latencies else None

    def to_dict(self) -> dict:
        return {
            "call_sid": self.call_sid,
            "started_at": self.started_at,
            "avg_pipeline_latency_ms": round(self.avg_pipeline_latency(), 1) if self.avg_pipeline_latency() else None,
            "avg_llm_latency_ms": round(self.avg_llm_latency(), 1) if self.avg_llm_latency() else None,
            "avg_tts_latency_ms": round(self.avg_tts_latency(), 1) if self.avg_tts_latency() else None,
            "interruptions": self.interruption_count,
            "reconnects": self.reconnect_count,
            "errors": {
                "stt": self.stt_errors,
                "tts": self.tts_errors,
                "llm": self.llm_errors,
            },
            "cost": {
                "gpt_prompt_tokens": self.gpt_prompt_tokens,
                "gpt_completion_tokens": self.gpt_completion_tokens,
                "tts_characters": self.tts_characters,
                "stt_audio_seconds": round(self.stt_audio_seconds, 1),
                "twilio_minutes": round(self.twilio_minutes, 2),
            },
        }


class MetricsCollector:
    """
    Centralized metrics collection for all active and historical calls.
    
    Usage:
        metrics_collector.record_pipeline_latency("call_123", 450.5)
        metrics_collector.record_interruption("call_123")
        summary = metrics_collector.get_call_metrics("call_123")
    """

    def __init__(self, max_completed: int = 200):
        self._active: dict[str, CallMetrics] = {}
        self._completed: list[CallMetrics] = []
        self._max_completed = max_completed

    def start_call(self, call_sid: str) -> CallMetrics:
        """Start tracking metrics for a new call."""
        metrics = CallMetrics(call_sid=call_sid)
        self._active[call_sid] = metrics
        logger.debug("metrics_tracking_started", call_sid=call_sid)
        return metrics

    def end_call(self, call_sid: str) -> Optional[CallMetrics]:
        """Move call metrics to completed history."""
        metrics = self._active.pop(call_sid, None)
        if metrics:
            self._completed.append(metrics)
            if len(self._completed) > self._max_completed:
                self._completed = self._completed[-self._max_completed:]
            logger.info(
                "call_metrics_final",
                call_sid=call_sid,
                avg_latency=metrics.avg_pipeline_latency(),
                interruptions=metrics.interruption_count,
            )
        return metrics

    def _get_or_create(self, call_sid: str) -> CallMetrics:
        if call_sid not in self._active:
            self._active[call_sid] = CallMetrics(call_sid=call_sid)
        return self._active[call_sid]

    # ── Latency Recording ─────────────────────────────────

    def record_stt_latency(self, call_sid: str, latency_ms: float) -> None:
        self._get_or_create(call_sid).stt_latencies.append(latency_ms)

    def record_llm_latency(self, call_sid: str, latency_ms: float) -> None:
        self._get_or_create(call_sid).llm_latencies.append(latency_ms)
        logger.debug("llm_latency_recorded", call_sid=call_sid, latency_ms=round(latency_ms, 1))

    def record_tts_latency(self, call_sid: str, latency_ms: float) -> None:
        self._get_or_create(call_sid).tts_latencies.append(latency_ms)

    def record_pipeline_latency(self, call_sid: str, latency_ms: float) -> None:
        self._get_or_create(call_sid).pipeline_latencies.append(latency_ms)

    # ── Event Counters ────────────────────────────────────

    def record_interruption(self, call_sid: str) -> None:
        self._get_or_create(call_sid).interruption_count += 1

    def record_reconnect(self, call_sid: str) -> None:
        self._get_or_create(call_sid).reconnect_count += 1

    def record_stt_error(self, call_sid: str) -> None:
        self._get_or_create(call_sid).stt_errors += 1

    def record_tts_error(self, call_sid: str) -> None:
        self._get_or_create(call_sid).tts_errors += 1

    def record_llm_error(self, call_sid: str) -> None:
        self._get_or_create(call_sid).llm_errors += 1

    # ── Cost Tracking ─────────────────────────────────────

    def record_gpt_tokens(self, call_sid: str, prompt_tokens: int, completion_tokens: int) -> None:
        m = self._get_or_create(call_sid)
        m.gpt_prompt_tokens += prompt_tokens
        m.gpt_completion_tokens += completion_tokens

    def record_tts_characters(self, call_sid: str, characters: int) -> None:
        self._get_or_create(call_sid).tts_characters += characters

    def record_stt_audio(self, call_sid: str, seconds: float) -> None:
        self._get_or_create(call_sid).stt_audio_seconds += seconds

    def record_twilio_minutes(self, call_sid: str, minutes: float) -> None:
        self._get_or_create(call_sid).twilio_minutes += minutes

    # ── Retrieval ─────────────────────────────────────────

    def get_call_metrics(self, call_sid: str) -> Optional[dict]:
        """Get metrics for a specific call."""
        m = self._active.get(call_sid)
        if m:
            return m.to_dict()
        for m in reversed(self._completed):
            if m.call_sid == call_sid:
                return m.to_dict()
        return None

    def get_active_calls_summary(self) -> list[dict]:
        """Get metrics for all active calls."""
        return [m.to_dict() for m in self._active.values()]

    def get_aggregate_summary(self) -> dict:
        """Get aggregate metrics across all completed calls."""
        all_calls = self._completed
        if not all_calls:
            return {"total_calls": 0}

        all_latencies = []
        total_interruptions = 0
        total_tokens = 0
        total_tts_chars = 0

        for m in all_calls:
            all_latencies.extend(m.pipeline_latencies)
            total_interruptions += m.interruption_count
            total_tokens += m.gpt_prompt_tokens + m.gpt_completion_tokens
            total_tts_chars += m.tts_characters

        return {
            "total_calls": len(all_calls),
            "active_calls": len(self._active),
            "avg_pipeline_latency_ms": round(sum(all_latencies) / len(all_latencies), 1) if all_latencies else None,
            "total_interruptions": total_interruptions,
            "total_gpt_tokens": total_tokens,
            "total_tts_characters": total_tts_chars,
        }


# Global metrics collector instance
metrics_collector = MetricsCollector()
