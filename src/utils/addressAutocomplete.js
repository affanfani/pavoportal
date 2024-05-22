import { Loader } from "@googlemaps/js-api-loader";

export async function getAddress(
  gAddressAutocomplete,
  gAddressCity,
  gAddressState,
  gAddressZip
) {
  // Set API key and API version
  const loader = new Loader({
    apiKey: "AIzaSyCm3qJQgPhsoX55IT55CTgjJQ_7h-W6Buk",
    version: "weekly",
  });

  // Import the API library
  const Places = await loader.importLibrary("places");

  // The input element needs to be passed to the API
  const input = document.getElementById("gAddressAutocomplete");

  // Options to be passed to the API
  const options = {
    componentRestrictions: { country: "us" }, // Limit address to US only
    fields: ["address_components"], // Fields to be returned by the API
  };

  // Create a new instance of the import
  const autocomplete = new Places.Autocomplete(input, options);

  // Parse results and display them on their respective fields
  autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();
    gAddressAutocomplete.value =
      place.address_components[0].long_name +
      " " +
      place.address_components[1].long_name;
    gAddressCity.value = place.address_components[2].long_name;
    gAddressState.value = place.address_components[4].short_name;
    gAddressZip.value = place.address_components[6].long_name;
  });
}
