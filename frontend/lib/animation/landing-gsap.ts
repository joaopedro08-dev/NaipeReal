import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(useGSAP, ScrollTrigger)

export { MOTION_OK, prefersReducedMotion } from "./reduced-motion"
export { gsap, ScrollTrigger, useGSAP }
