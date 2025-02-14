import { Loader } from "@googlemaps/js-api-loader";

export async function getAddress(
  gAddressAutocomplete,
  gAddressCity,
  gAddressState,
  gAddressZip,
  id
) {
  // Set API key and API version
  const loader = new Loader({
    apiKey: "AIzaSyCm3qJQgPhsoX55IT55CTgjJQ_7h-W6Buk",
    version: "weekly",
  });

  // Import the API library

  const Places = await loader.importLibrary("places");

  // The input element needs to be passed to the API
  const input = document.getElementById(id);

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
    const parsedAddress = parseAddress(place.address_components);
    gAddressAutocomplete.value =
      parsedAddress.street_number + " " + parsedAddress.address;
    gAddressCity.value = parsedAddress.city;
    gAddressState.value = parsedAddress.state;
    gAddressZip.value = parsedAddress.zip;
  });
}

export async function getAddressByRef(ref, id, carriersStore, index) {
  // Set API key and API version
  const loader = new Loader({
    apiKey: "AIzaSyCm3qJQgPhsoX55IT55CTgjJQ_7h-W6Buk",
    version: "weekly",
  });

  // Import the API library

  const Places = await loader.importLibrary("places");

  // The input element needs to be passed to the API
  const input = document.getElementById(id);

  // Options to be passed to the API
  const options = {
    componentRestrictions: { country: "us" }, // Limit address to US only
    fields: ["formatted_address", "address_components"],
  };

  // Create a new instance of the import
  const autocomplete = new Places.Autocomplete(input, options);

  // Parse results and display them on their respective fields
  autocomplete.addListener("place_changed", () => {
    console.log("called")
    const place = autocomplete.getPlace();
    const parsedAddress = parseAddress(place.address_components);

    ref.gAddress = place.formatted_address;
    ref.gAddressAutocomplete =
      parsedAddress.street_number + " " + parsedAddress.address;
    ref.gAddressCity = parsedAddress.city;
    ref.gAddressState = parsedAddress.state;
    ref.gAddressZip = parsedAddress.zip;

    ref.cAddress = place.formatted_address;
    ref.cAddressAutocomplete =
      parsedAddress.street_number + " " + parsedAddress.address;
    ref.cAddressCity = parsedAddress.city;
    ref.cAddressState = parsedAddress.state;
    ref.cAddressZip = parsedAddress.zip;


    if (carriersStore && index >= 0) {
      
      if (carriersStore.$id === "carrier") {
        const newAddress = {
          address1: parsedAddress.street_number + " " + parsedAddress.address,
          rawAddress: ref.cAddress,
          city: parsedAddress.city,
          state: parsedAddress.state,
          zip: parsedAddress.zip,
        };
        carriersStore.setCarrierAddress(newAddress, index);
      } else if (carriersStore.$id === "intermediary") {
        const newAddress = {
          address1: parsedAddress.street_number + " " + parsedAddress.address,
          rawAddress: ref.gAddress,
          city: parsedAddress.city,
          state: parsedAddress.state,
          zip: parsedAddress.zip,
        };
        carriersStore.setIntermediaryAddress(newAddress, index);
      }
    }
  });
}

function parseAddress(addressComponents) {
  const parsedAddress = {
    street_number: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  };

  addressComponents.forEach(function (item) {
    if (item.types.includes("street_number")) {
      parsedAddress.street_number = item.long_name;
    }
    if (item.types.includes("route")) {
      parsedAddress.address = item.long_name;
    }
    if (item.types.includes("locality")) {
      parsedAddress.city = item.long_name;
    }
    if (item.types.includes("administrative_area_level_1")) {
      parsedAddress.state = item.short_name;
    }
    if (item.types.includes("postal_code")) {
      parsedAddress.zip = item.long_name;
    }
  });

  return parsedAddress;
}
