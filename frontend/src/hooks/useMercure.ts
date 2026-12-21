"use client";

import { useEffect } from "react";
import { MERCURE_URL } from "@/constants/app";

const useMercure = (topic: string, onMessage: () => void): void => {
	// Subscribe to Mercure topic and invoke onMessage on every received update
	useEffect(() => {
		if (!MERCURE_URL) {
			return;
		}

		const url = new URL(MERCURE_URL);
		url.searchParams.append("topic", topic);

		const eventSource = new EventSource(url.toString());

		eventSource.onmessage = () => onMessage();

		return () => eventSource.close();
	}, [topic, onMessage]);
};

export default useMercure;
