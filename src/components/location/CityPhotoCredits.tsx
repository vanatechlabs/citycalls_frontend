import { fetchCityCardsSettings } from "@/lib/api/cityCards";
import { CITY_PHOTOS } from "./cityPhotos";

// Credits for the built-in city photos still used on the city cards; gone once
// admin has replaced them all.
export async function CityPhotoCredits() {
  const { cities } = await fetchCityCardsSettings();
  const used = CITY_PHOTOS.filter((photo) => cities.some((city) => city.image === photo.image));
  if (used.length === 0) return null;

  return (
    <p>
      City photos (cropped and brightened) are used under Creative Commons licences:{" "}
      {used.map(({ image, alt, credit }, i) => (
        <span key={image}>
          {i > 0 && "; "}
          <a href={credit.source} target="_blank" rel="noopener noreferrer" className="hover:underline">{alt}</a> by {credit.author} (
          <a href={credit.licenseUrl} target="_blank" rel="license noopener noreferrer" className="hover:underline">{credit.license}</a>)
        </span>
      ))}
      .
    </p>
  );
}
