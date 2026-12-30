import InactivityLogout from "./components/inactivity-logout";
import { SlideshowView } from "@/components/SlideshowView";

export default function Home() {
  return (
    <>
      <InactivityLogout />
      <SlideshowView />
    </>
  );
}
