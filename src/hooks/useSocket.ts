import { useEffect, useState } from "react";

import {
  getSocket,
  connectSocket,
  disconnectSocket,
} from "../services/socket.service";

export interface LiveOccupancyEvent {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
  genderCount: {
    male: number;
    female: number;
  };
}

export interface AlertEvent {
  ts: number;
  eventId: string;
  direction: string;
  personName: string;
  severity: string;
  siteId: string;
  siteName: string;
  zoneId: string;
  zoneName: string;
}

export function useSocket() {
  const [connected, setConnected] = useState(false);

  const [liveOccupancy, setLiveOccupancy] =
    useState<LiveOccupancyEvent | null>(null);

  const [occupancyBySite, setOccupancyBySite] =
    useState<Record<string, LiveOccupancyEvent>>({});

  const [alerts, setAlerts] = useState<AlertEvent[]>([]);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => {
      setConnected(true);
      setError(null);

    };

    const handleDisconnect = () => {
      setOccupancyBySite({});
      setLiveOccupancy(null);
      setConnected(false);
    };

    const handleError = (err: Error) => {
      setConnected(false);
      setError(err.message);
    };

    const handleOccupancy = (data: LiveOccupancyEvent) => {
      setLiveOccupancy(data);

      setOccupancyBySite((previous) => {
        const existing = previous[data.siteId];

        if (existing && existing.ts > data.ts) {
          return previous;
        }

        return {
          ...previous,
          [data.siteId]: data,
        };
      });
    };

    const handleAlert = (data: AlertEvent) => {
      setAlerts((previous) => {
        if (previous.some(
          (alert) => alert.eventId === data.eventId
        )) {
          return previous;
        }

        return [data, ...previous].slice(0, 100);
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleError);
    socket.on("live_occupancy", handleOccupancy);
    socket.on("alert", handleAlert);

    connectSocket();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleError);
      socket.off("live_occupancy", handleOccupancy);
      socket.off("alert", handleAlert);

      disconnectSocket();
    };
  }, []);

  return {
    connected,
    liveOccupancy,
    occupancyBySite,
    alerts,
    error,
  };
}