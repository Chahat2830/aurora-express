"use client";
import {useSearchParams} from "next/navigation";
import Experience from "./Experience";
import {destinations} from "@/lib/journey";
export default function TrainPage(){const params=useSearchParams();const to=params.get("to")||"france";const destination=destinations.find(d=>d.id===to)||destinations[0];return <Experience key={destination.id} kind="train" destination={destination}/>}
