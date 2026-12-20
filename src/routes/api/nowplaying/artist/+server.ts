import DuckyRadio from "#lib/DuckyRadio.ts"

export const GET = async () => {
  const radio = new DuckyRadio();
  return Response.json({artist: await radio.getCurrentTrackArtist()});
}
