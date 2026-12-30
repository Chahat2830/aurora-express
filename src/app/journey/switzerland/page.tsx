import Experience from "@/components/Experience";
import {destinations} from "@/lib/journey";
export default function Page(){return <Experience kind="market" destination={destinations.find(d=>d.id==="switzerland")!}/>}
