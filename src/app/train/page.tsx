import { Suspense } from "react";
import TrainPage from "@/components/TrainPage";
export default function Page(){return <Suspense fallback={<div className="loading-screen">Preparing the Aurora Express…</div>}><TrainPage/></Suspense>}
