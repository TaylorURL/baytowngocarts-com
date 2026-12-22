import { TESTIMONIALS } from "../../constants/testimonials/TestimonialConstants.js";
import Band from "../ui/Band.jsx";
import Stars from "../ui/Stars.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";

const TestimonialSection = () => (
  <Band surface="concrete" labelledBy="reviews">
    <div className="page-wrap">
      <SectionHeading id="reviews" title="What people say" />
      <ul className="mt-8 grid gap-10 lg:mt-14 lg:grid-cols-3 lg:gap-12">
        {TESTIMONIALS.slice(0, 3).map(({ name, rating, text, location }) => (
          <li key={name}>
            <figure className="flex h-full flex-col border-t-4 border-race-600 pt-6">
              <span className="mb-4 text-race-600">
                <Stars value={rating} />
              </span>
              <blockquote className="text-lg leading-relaxed">
                {text}
              </blockquote>
              <figcaption className="mt-4 text-base text-[var(--fg-muted)] lg:mt-auto lg:pt-8">
                <span className="font-semibold text-[var(--fg-default)]">
                  {name}
                </span>
                , {location}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  </Band>
);

export default TestimonialSection;
