export const Clock = ({now}) =>{
    let offset = null;

    function updateOffset(serverNow){
        const sample = serverNow - now();
        if( offset === null || sample > offset) offset = sample;
    }

    function getServerTime(){
        if (offset === null) {
            throw new Error("Offset nije inicijalizovan");
        }
        return now() + offset;
    }

    return {
        updateOffset,
        getServerTime
    };
}