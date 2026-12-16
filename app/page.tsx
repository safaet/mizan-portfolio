import { About } from "@/components/campaign/about"
import { Contact } from "@/components/campaign/contact"
import { Header } from "@/components/campaign/header"
import { Hero } from "@/components/campaign/hero"
import { PastWork } from "@/components/campaign/past-work"
import { Promises } from "@/components/campaign/promises"
import { Volunteer } from "@/components/campaign/volunteer"
import { VoteInfo } from "@/components/campaign/vote-info"

export default function Home() {
  return <><Header /><main><Hero /><About /><Promises /><PastWork /><VoteInfo /><Volunteer /></main><Contact /></>
}
